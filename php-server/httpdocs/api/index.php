<?php
declare(strict_types=1);
ini_set('display_errors','0');
require_once __DIR__.'/lib/bootstrap.php';
require_once __DIR__.'/lib/validation.php';
require_once __DIR__.'/lib/content.php';
require_once __DIR__.'/lib/dashboard.php';
require_once __DIR__.'/lib/accounts.php';
require_once __DIR__.'/lib/uploads.php';
require_once __DIR__.'/lib/contact.php';
try {
    config(); $route=$_GET['route'] ?? '';
    if (!is_string($route) || !preg_match('~^[a-zA-Z0-9._/-]{0,250}$~D',$route) || str_contains($route,'..')) fail(404,'ไม่พบ endpoint นี้');
    $parts=explode('/',trim($route,'/')); $method=strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    if ($method==='POST' && isset($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'])) $method=enum_value($_SERVER['HTTP_X_HTTP_METHOD_OVERRIDE'],'method',['PUT','DELETE']);
    if (!in_array($method,['GET','POST','PUT','DELETE'],true)) fail(405,'ไม่รองรับคำขอนี้');
    if ($parts[0]==='admin') { $actor=require_user(); if ($method==='GET') release_read_session(); }
    if ($route==='admin/dashboard' && $method==='GET') dashboard_route();
    if ($method!=='GET') { require_https(); check_mutation(); }
    if (isset($actor)) {
        if ($method!=='GET') $_SESSION['active_at']=time();
        if (($parts[1] ?? '')==='history') history_route($route,$method,$actor);
        if (($parts[1] ?? '')==='security') security_route($route,$method,$actor);
        if ($method!=='GET' && in_array($parts[1],['news','projects','site-references','jobs','uploads','public-content'],true))
            $GLOBALS['event']=[$actor['username'],$method.' '.$parts[1],isset($parts[2])?(int)$parts[2]:null];
    }
    if ($route==='health' && $method==='GET') { query('SELECT 1'); json_response(['ok'=>true,'backend'=>'php']); }
    if ($parts[0]==='auth' && count($parts)===2) auth_route($parts[1],$method);
    if ($route==='contact' && $method==='POST') contact_route();
    if ($route==='admin/public-content' && $method==='POST') {
        ensure_site_reference_year();
        ensure_jobs();
        $counts=[];
        foreach (['news','projects','site-references','jobs'] as $kind) $counts[$kind]=count(refresh_public_content($kind)['items']);
        json_response(['ok'=>true,'counts'=>$counts]);
    }
    if ($route==='visitors' && in_array($method,['GET','POST'],true)) {
        $counted=false;
        if ($method==='POST' && empty($_COOKIE['idie_visit'])) {
            rate_limit('visit:'.request_ip(),30,3600);
            query('INSERT INTO visitor_counter (id,total) VALUES (1,1) ON DUPLICATE KEY UPDATE total=total+1');
            setcookie('idie_visit','1',['expires'=>time()+86400,'path'=>'/','secure'=>is_https(),'httponly'=>true,'samesite'=>'Lax']);
            $counted=true;
        }
        $total=(int)query('SELECT total FROM visitor_counter WHERE id=1')->fetchColumn();
        // GET สร้างไฟล์ครั้งแรกได้ด้วย เพื่อไม่ให้การแสดงยอดต้องรอ POST และ CSRF ที่ช้า
        // หลังจากนั้นเขียนใหม่เฉพาะเมื่อมีการนับเพิ่มจริง
        if ($counted || !published_visitor_total_exists()) publish_visitor_total($total);
        json_response(['total'=>$total]);
    }
    $admin=$parts[0]==='admin'; if ($admin) array_shift($parts);
    if ($admin && $parts[0]==='users') { array_shift($parts); users_route($parts,$method,$actor); }
    if ($admin && $parts===['uploads'] && $method==='POST') save_uploaded_image();
    if (in_array($parts[0],['news','projects','site-references','jobs'],true) && count($parts)<=2) content_route($parts[0],$parts[1] ?? null,$admin,$method);
    fail(404,'ไม่พบ endpoint นี้');
} catch (Throwable $e) { public_error($e); }
