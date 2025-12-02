<?php

use App\Http\Controllers\ProductController;
use Illuminate\Support\Facades\Route;

Route::get('/', [ProductController::class, 'index']);

// API routes for JavaScript
Route::get('/api/products', [ProductController::class, 'apiIndex']);
Route::post('/api/products', [ProductController::class, 'apiStore']);
Route::put('/api/products/{id}', [ProductController::class, 'apiUpdate']);
Route::delete('/api/products/{id}', [ProductController::class, 'apiDestroy']);
