<?php

use Illuminate\Support\Facades\Route;

$serveFrontend = static function () {
    $response = response()->file(public_path('index.html'));
    $response->headers->set('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');

    return $response;
};

Route::get('/', $serveFrontend);
Route::get('/{path}', $serveFrontend)
    ->where('path', '^(?!api(?:/|$)).+');
