<?php
declare(strict_types=1);
require_once dirname(__DIR__).'/httpdocs/api/lib/bootstrap.php';
foreach ([[100,5,1795],[2000,1801,0],[28801,10,0],[28795,10,5]] as [$age,$idle,$expected]) {
    $_SESSION=['authenticated_at'=>time()-$age,'active_at'=>time()-$idle];
    $left=session_remaining();
    if ($left>$expected || $left<max(0,$expected-1)) throw new RuntimeException('Unexpected time remaining');
}
echo "Session clock checks passed\n";
