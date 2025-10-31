<?php

namespace App\Http\Controllers\Role;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use App\Models\UserHasRole;
use Elegant\Sanitizer\Sanitizer;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class RoleController extends Controller
{
    public function index()
    {
        return inertia('Roles/Index');
    }

    public function getRoles()
    {
        try {
           $user = Auth::user();

        $roles = UserHasRole::with('role')
            ->where('user_id', $user->id)
            ->latest()
            ->get()
            ->map(function ($role, $index) {
                return [
                    'sr_no' => $index + 1,
                    'id' => $role->role_id,
                    'role_name' => $role->role_name ?? 'NA',
                    'created_at' => $role->created_at->format('d-m-Y'),
                ];
            });

         

            return response()->json($roles);

        } catch (Exception $e) {
            return response()->json(['error' => 'Failed to fetch roles'], 500);
        }

    }

      public function save(Request $request)
    {
        DB::beginTransaction();
        try {
            $auth_user = Auth::user();
            $main_role_name = '';
            $user_role_name = '';

            $sanitizer = new Sanitizer($request->all(), [
                'role_name' => 'trim|strip_tags|cast:string|empty_string_to_null',
                'role_id' => 'empty_string_to_null',
            ]);

            $data = $sanitizer->sanitize();
            $main_role_name = strtolower(str_replace(' ', '_', $data['role_name']));
            $main_role_name = strtolower(str_replace('-', '#', $main_role_name)) . '|' . $auth_user->id;

            $user_role_name = $data['role_name'] ?? '';


            $role = Role::updateOrCreate(
                ['id' => $data['role_id'] ?? null],
                ['name' => $main_role_name]
            );


            $user_has_role = UserHasRole::updateOrCreate(
                ['user_id' => $auth_user->id, 'role_id' => $role->id],
                ['role_id' => $role->id, 'role_name' => $user_role_name]
            );

            $message = $data['role_id'] ? 'Role updated successfully' : 'Role created successfully';

            $response = [
                'status' => 'success',
                'message' => $message,
            ];
            
            DB::commit();
            return response()->json($response);

        } catch (Exception $e) {
            dd($e->getMessage());
            DB::rollBack();
            return response()->json(['status' => 'error', 'message' => 'Something went wrong'], 500);

        }
    }
    public function showPermissions($id)
    {
        $role = Role::findOrFail($id);

        $rolePermissions = $role->permissions()->pluck('name')->toArray();
        $allPermissions = Permission::pluck('name')->toArray();


        return inertia('Roles/ShowPermissions', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
            ],
            'rolePermissions' => $rolePermissions,
            'allPermissions' => $allPermissions,
        ]);
    }

    public function updatePermissions(Request $request, $id){
            $request->validate([
                'permissions' => 'array',
            ]);


            $role = Role::findOrFail($id);
            $role->syncPermissions($request->permissions ?? []);

            return back()->with('success', 'Permissions updated successfully.');
    }

   public function delete_role(Request $request,$id)
    {
            DB::beginTransaction();

            try {
            
                if (!$id) {
                    return response()->json(['status' => 'error', 'message' => 'Role ID is required'], 422);
                }
                $userRole = UserHasRole::where('role_id', $id)->first();
                if (!$userRole) {
                    return response()->json(['status' => 'error', 'message' => 'User role not found'], 422);
                }
                $role = Role::where('id', $userRole->role_id)->first();
                if (!$role) {
                    return response()->json(['status' => 'error', 'message' => 'Role not found'], 422);
                }
                // Remove all permissions attached to this role
                $role->syncPermissions([]);

                // Delete from custom user-role table
                $userRole->delete();
                // Delete from Spatie roles table
                $role->delete();

                $response = [
                    'status' => 'success',
                    'message' => 'The role deleted successfully',
                ];

                DB::commit();
                return response()->json($response);

            } catch (Exception $e) {
                DB::rollBack();
                return response()->json(['status' => 'error', 'message' => 'Something went wrong'], 500);
            }
    }


}
