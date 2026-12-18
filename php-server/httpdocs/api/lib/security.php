<?php
declare(strict_types=1);

function session_remaining(): int {
    return max(0,min(($_SESSION['authenticated_at'] ?? 0)+28800,($_SESSION['active_at'] ?? 0)+1800)-time());
}
function user_profile(array $row): array {
    return ['id'=>(int)$row['id'],'username'=>$row['username'],'displayName'=>$row['display_name'],
        'remaining'=>session_remaining(),'absoluteRemaining'=>max(0,$_SESSION['authenticated_at']+28800-time())];
}
// Keep a bounded log beside the private session directory. Both readers and
// writers lock the same file so concurrent requests cannot interleave entries.
function event_file(): string { return private_root().'/admin-events.jsonl'; }
function record_event(string $actor,string $action,?int $target=null): void {
    $file=@fopen(event_file(),'c+b');
    try {
        if (!$file || !flock($file,LOCK_EX)) throw new RuntimeException();
        $line=json_encode(['id'=>bin2hex(random_bytes(12)),'occurred_at'=>gmdate('Y-m-d H:i:s'),
            'actor'=>$actor,'action'=>$action,'target_id'=>$target],JSON_THROW_ON_ERROR)."\n";
        if (fstat($file)['size']>262144) {
            $lines=explode("\n",trim(stream_get_contents($file)));
            $line=implode("\n",array_slice($lines,-99))."\n".$line;
            if (!ftruncate($file,0)) throw new RuntimeException();
        }
        if (fseek($file,0,SEEK_END)!==0 || fwrite($file,$line)!==strlen($line) || !fflush($file))
            throw new RuntimeException();
    } catch (Throwable $error) {
        error_log('[IDIE] audit write failed');
    } finally { if ($file) fclose($file); }
}
function recent_events(): array {
    $file=@fopen(event_file(),'rb');
    try {
        if (!$file || !flock($file,LOCK_SH)) fail(503,'อ่านประวัติกิจกรรมไม่ได้ กรุณาตรวจสิทธิ์ไฟล์');
        $rows=[];
        while (($line=fgets($file))!==false) {
            $row=json_decode($line,true);
            if (isset($row['id'],$row['action'],$row['actor'],$row['occurred_at'])) $rows[]=$row;
        }
        return array_reverse(array_slice($rows,-100));
    } finally { if ($file) fclose($file); }
}
function confirm_password(array $actor,array $data): array {
    rate_limit('confirm:'.$actor['id'],15,900);
    $row=query('SELECT * FROM users WHERE id=?',[$actor['id']])->fetch();
    $password=$data['currentPassword'] ?? '';
    if (!$row || !is_string($password) || strlen($password)>72 || !password_verify($password,$row['password_hash'])) {
        record_event($actor['username'],'confirm.failed');
        fail(400,'รหัสผ่านปัจจุบันไม่ถูกต้อง');
    }
    return $row;
}
function security_route(string $route,string $method,array $actor): void {
    if ($route==='admin/security/events' && $method==='GET') {
        json_response(recent_events());
    }
    if ($method!=='POST') fail(403,'ไม่มีสิทธิ์ดูรายการนี้');
    if ($route==='admin/security/active') {
        $actor['remaining']=session_remaining();
        json_response($actor);
    }
    $data=json_input();
    if ($route==='admin/security/confirm') {
        confirm_password($actor,$data);
        $_SESSION['confirmed_at']=time();
        json_response(['ok'=>true]);
    }
    fail(404,'ไม่พบรายการนี้');
}
