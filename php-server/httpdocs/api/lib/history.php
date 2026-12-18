<?php
declare(strict_types=1);

const HISTORY_SECONDS = 30*86400;
const HISTORY_KINDS = ['news','projects','site-references','jobs'];

function history_root(): string {
    $root=private_root().'/history';
    if (!is_dir($root) && !@mkdir($root,0700) && !is_dir($root))
        fail(503,'สร้างโฟลเดอร์ประวัติไม่ได้ กรุณาตรวจสิทธิ์พื้นที่ส่วนตัว');
    return $root;
}
function history_id(string $key): bool {
    return (bool)preg_match('/^[0-9]{10}-[a-f0-9]{24}$/D',$key);
}
function discard_snapshot(string $dir): void {
    if (!history_id(basename($dir)) || !is_dir($dir) || is_link($dir)) return;
    foreach (scandir($dir) as $file) {
        if ($file==='item.json' || preg_match('/^[a-f0-9]{32}(-small)?\.(jpg|png|webp)$/D',$file))
            @unlink($dir.'/'.$file);
    }
    if (!@rmdir($dir)) error_log('[IDIE] history cleanup deferred');
}
function snapshot_items(): Generator {
    $root=history_root();
    foreach (scandir($root,SCANDIR_SORT_DESCENDING) as $key) {
        if (!history_id($key) || is_link($root.'/'.$key)) continue;
        if ((int)$key<=time()-HISTORY_SECONDS) {
            discard_snapshot($root.'/'.$key);
            continue;
        }
        $item=load_snapshot($key);
        if ($item) yield $key=>$item;
    }
}
function load_snapshot(string $key): ?array {
    if (!history_id($key) || (int)$key<=time()-HISTORY_SECONDS) return null;
    $dir=history_root().'/'.$key;
    if (is_link($dir) || !is_file($dir.'/item.json')) return null;
    $item=json_decode(file_get_contents($dir.'/item.json'),true,64,JSON_THROW_ON_ERROR);
    if (!in_array($item['kind'],HISTORY_KINDS,true) || !is_int($item['data']['id'])) fail(503,'ประวัติไม่สมบูรณ์');
    return $item;
}
function store_snapshot(string $kind,array $row,bool $deleted): string {
    $data=map_content($kind,$row,true);
    $root=history_root();
    // Expire old copies on the next write even if nobody opens the history panel.
    foreach (scandir($root) as $key) {
        if (history_id($key) && (int)$key<=time()-HISTORY_SECONDS) discard_snapshot($root.'/'.$key);
    }
    $dir=$root.'/'.time().'-'.bin2hex(random_bytes(12));
    if (!mkdir($dir,0700)) fail(503,'สร้างสำเนาไม่ได้');
    try {
        $images=[];
        foreach (managed_image_paths([$data]) as $path) {
            $src=web_root().$path;
            $dest=$dir.'/'.basename($path);
            if (!is_file($src) || is_link($src)) fail(409,'รูปเดิมไม่ครบ กรุณาตรวจไฟล์ก่อนแก้ไข');
            $hash=hash_file('sha256',$src);
            if (!$hash || !copy($src,$dest) || $hash!==hash_file('sha256',$dest)) fail(503,'สำรองรูปไม่สำเร็จ');
            $images[$path]=$hash;
        }
        $json=json_encode(compact('kind','deleted','data','images'),JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);
        if (file_put_contents($dir.'/item.json',$json,LOCK_EX)!==strlen($json)) fail(503,'สำรองเนื้อหาไม่สำเร็จ');
        return $dir;
    } catch (Throwable $e) { discard_snapshot($dir); throw $e; }
}
function restore_images(string $key,array $item,array &$added): void {
    foreach (managed_image_paths([$item['data']]) as $path) {
        $file=web_root().$path;
        $hash=$item['images'][$path] ?? null;
        if (!$hash || is_link($file)) fail(409,'ตรวจสอบไฟล์รูปไม่สำเร็จ');
        if (!is_file($file)) {
            $src=history_root().'/'.$key.'/'.basename($path);
            if (!is_file($src) || is_link($src) || hash_file('sha256',$src)!==$hash)
                fail(409,'สำเนารูปไม่สมบูรณ์');
            $added[]=$file;
            if (!copy($src,$file)) fail(503,'กู้รูปไม่สำเร็จ');
        }
        if (hash_file('sha256',$file)!==$hash) fail(409,'ไฟล์ชื่อเดียวกันมีเนื้อหาต่างกัน');
    }
}
function history_status(): array {
    $lock=content_image_lock();
    try {
        $items=[]; $bytes=0;
        foreach (snapshot_items() as $key=>$item) {
            $d=$item['data'];
            $items[]=['key'=>$key,'kind'=>$item['kind'],'deleted'=>$item['deleted'],'id'=>$d['id'],
                'title'=>$d['title']['th'] ?? $d['name']['th'],'date'=>(int)$key];
            foreach (glob(history_root().'/'.$key.'/*') ?: [] as $path) $bytes+=filesize($path);
        }
        $used=array_fill_keys(referenced_images(),true);
        $unused=[]; $size=0; $count=0;
        foreach (scandir(web_root().'/uploads') as $name) {
            if (!preg_match('/^([a-f0-9]{32})(?:-small)?\.(jpg|png|webp)$/D',$name,$m)) continue;
            $file=web_root().'/uploads/'.$name;
            if (is_link($file) || !is_file($file)) continue;
            $size+=filesize($file); $count++;
            $base='/uploads/'.$m[1];
            if (filemtime($file)<time()-7*86400 && !isset($used[$base.'.'.$m[2]]) && !isset($used[$base.'-small.'.$m[2]]))
                $unused[]=$name;
        }
        return compact('items','bytes','size','count','unused');
    } finally { fclose($lock); }
}
function check_cache(string $kind): string {
    if ($kind==='jobs' && !jobs_initialized()) return 'unavailable';
    $lock=public_content_lock($kind);
    try {
        $file=public_content_directory().'/'.$kind.'.json';
        if (!is_file($file)) return 'missing';
        $cached=json_decode(file_get_contents($file),true);
        $current=public_content_snapshot($kind);
        foreach (['kind','version','items','expiresAt'] as $field)
            if (!is_array($cached) || !array_key_exists($field,$cached) || $cached[$field]!==$current[$field]) return 'stale';
        return 'ok';
    } finally { fclose($lock); }
}
function history_route(string $route,string $method,array $actor): void {
    if ($method==='GET' && $route==='admin/history') {
        $status=history_status();
        foreach (HISTORY_KINDS as $kind) {
            try { $status['cache'][$kind]=check_cache($kind); }
            catch (Throwable $e) { $status['cache'][$kind]='unavailable'; }
        }
        json_response($status);
    }
    if ($method==='POST' && $route==='admin/history/refresh') {
        foreach (HISTORY_KINDS as $kind) {
            if ($kind!=='jobs' || jobs_initialized()) refresh_public_content($kind);
        }
        record_event($actor['username'],'cache.refresh');
        json_response(['ok'=>true]);
    }
    if ($method==='POST' && $route==='admin/history/restore') {
        $key=json_input()['key'] ?? null;
        if (!is_string($key) || !history_id($key)) fail(400,'รหัสประวัติไม่ถูกต้อง');
        $lock=content_image_lock();
        $item=load_snapshot($key);
        if (!$item) fail(404,'ไม่พบสำเนาหรือหมดอายุแล้ว');
        $id=$item['data']['id'];
        $GLOBALS['event']=[$actor['username'],'restore '.$item['kind'],$id];
        content_route($item['kind'],(string)$id,true,'PUT',$key,$item,$lock);
    }
    fail(404,'ไม่พบรายการนี้');
}
