<?php

namespace Database\Seeders;

use App\Models\Permission;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $permissions = [
            // User Management
            'user_view',
            'user_create',
            'user_edit',
            'user_delete',

            // Roles
            'role_view',
            'role_create',
            'role_edit',
            'role_delete',

            // Products
            'product_view',
            'product_create',
            'product_edit',
            'product_delete',

            // Orders
            'order_view',
            'order_create',
            'order_edit',
            'order_delete',

            // Dashboard / Configurations (optional)
            'dashboard_access',
            'settings_manage',
        ];

        foreach ($permissions as $permission) {
            Permission::updateOrCreate(
                ['name' => $permission],
                ['guard_name' => 'web'] // ensure correct guard name
            );
        }

    }
}
