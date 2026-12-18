<?php
// Outside /api so the IIS API rewrite does not handle browser reports.
http_response_code(204);
header('Cache-Control: no-store');
