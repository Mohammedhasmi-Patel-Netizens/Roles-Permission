<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Role\RoleController;
use App\Http\Controllers\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::get('/dashboard', function () {
    return Inertia::render('Dashboard');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::get('/roles/{id}/permissions', [RoleController::class, 'showPermissions'])->name('roles.permissions');
    Route::get('/roles', [RoleController::class, 'index'])->name('roles.index');
    Route::get('/roles/list', [RoleController::class, 'getRoles'])->name('roles.list');
    Route::post('/roles/save', [RoleController::class, 'save'])->name('roles.save');
    Route::post('/roles/{id}/update-permissions', [RoleController::class, 'updatePermissions']);
    Route::delete('/roles/{id}', [RoleController::class, 'delete_role'])->name('roles.delete');

    Route::prefix('users')->name('users.')->group(function () {
        Route::get('/', [UserController::class, 'index'])->name('index');
        Route::get('/list', [UserController::class, 'list'])->name('index');
        Route::get('/create', [UserController::class, 'create'])->name('create');
        Route::post('/save', [UserController::class, 'store'])->name('store');
        Route::get('/{user}/edit', [UserController::class, 'edit'])->name('edit');
        Route::put('/{user}', [UserController::class, 'update'])->name('update');
        Route::delete('/{user}', [UserController::class, 'destroy'])->name('destroy');
    });

});



require __DIR__.'/auth.php';
