<?php

use Illuminate\Support\Facades\Route;

$serveFrontend = static function () {
    return response()->file(public_path('index.html'));
};

Route::get('/', $serveFrontend);
Route::get('/{path}', $serveFrontend)
    ->where('path', '^(?!api(?:/|$)).+');
