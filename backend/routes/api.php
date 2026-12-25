<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class)->name('health');

Route::post('/auth/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1')
    ->name('auth.login');

Route::middleware(['auth:sanctum', 'active'])->group(function (): void {
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');
    Route::get('/auth/me', [AuthController::class, 'me'])->name('auth.me');

    Route::patch('/users/me', [UserController::class, 'updateSelf'])->name('users.me.update');
    Route::patch('/users/me/password', [UserController::class, 'updatePassword'])->name('users.me.password');
    Route::get('/users', [UserController::class, 'index'])
        ->middleware('role:owner')
        ->name('users.index');
});
