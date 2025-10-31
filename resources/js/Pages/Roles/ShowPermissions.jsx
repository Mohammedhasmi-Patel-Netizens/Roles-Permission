import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';

export default function ShowPermissions({ role, rolePermissions, allPermissions }) {
    const [selectedPermissions, setSelectedPermissions] = useState(rolePermissions);
    const [search, setSearch] = useState('');

    // 🧩 Group permissions by module prefix (e.g., "user_", "role_")
    const groupedPermissions = useMemo(() => {
        const groups = {};

        allPermissions.forEach((perm) => {
            const [groupName] = perm.split('_'); // e.g., user_view -> "user"
            if (!groups[groupName]) groups[groupName] = [];
            groups[groupName].push(perm);
        });

        // 🔍 Optional: filter by search term
        if (search.trim()) {
            return Object.fromEntries(
                Object.entries(groups).filter(([group, perms]) =>
                    group.toLowerCase().includes(search.toLowerCase()) ||
                    perms.some((p) => p.toLowerCase().includes(search.toLowerCase()))
                )
            );
        }

        return groups;
    }, [allPermissions, search]);

    // 🧠 Toggle parent (select/unselect all children)
    const toggleParent = (group, permissions) => {
        const allSelected = permissions.every((p) => selectedPermissions.includes(p));

        if (allSelected) {
            // Uncheck all in this group
            setSelectedPermissions((prev) =>
                prev.filter((p) => !permissions.includes(p))
            );
        } else {
            // Add all from this group
            setSelectedPermissions((prev) => [
                ...new Set([...prev, ...permissions]),
            ]);
        }
    };

    // 🧠 Toggle individual permission
    const togglePermission = (permission) => {
        setSelectedPermissions((prev) =>
            prev.includes(permission)
                ? prev.filter((p) => p !== permission)
                : [...prev, permission]
        );
    };

    // 💾 Save changes
    const handleSubmit = () => {
        router.post(`/roles/${role.id}/update-permissions`, {
            permissions: selectedPermissions,
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-800">
                        Manage Permissions – {role.name}
                    </h2>
                    <Link
                        href={route('roles.index')}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                    >
                        ← Back to Roles
                    </Link>
                </div>
            }
        >
            <Head title={`Permissions for ${role.name}`} />

            <div className="py-12 max-w-5xl mx-auto">
                <div className="bg-white shadow-lg rounded-2xl p-8 border border-gray-100">
                    {/* 🔍 Search Bar */}
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold text-gray-800">
                            Assign Permissions
                        </h3>

                        <div className="flex items-center space-x-2 bg-gray-100 px-3 py-2 rounded-lg">
                            <Search className="w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search modules or permissions..."
                                className="bg-gray-100 text-sm focus:outline-none"
                            />
                        </div>
                    </div>

                    {/* 🗂️ Grouped Permissions */}
                    <div className="space-y-6">
                        {Object.entries(groupedPermissions).length === 0 ? (
                            <p className="text-gray-500 italic">No permissions found.</p>
                        ) : (
                            Object.entries(groupedPermissions).map(([group, permissions]) => {
                                const allSelected = permissions.every((p) =>
                                    selectedPermissions.includes(p)
                                );

                                return (
                                    <div
                                        key={group}
                                        className="border border-gray-200 rounded-xl p-4 bg-gray-50 hover:bg-gray-100 transition"
                                    >
                                        {/* 🧩 Parent Checkbox */}
                                        <div className="flex items-center justify-between mb-3">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={allSelected}
                                                    onChange={() => toggleParent(group, permissions)}
                                                    className="rounded text-indigo-600 focus:ring-indigo-500"
                                                />
                                                <span className="text-lg font-semibold text-gray-800 capitalize">
                                                    {group.replaceAll('_', ' ')}
                                                </span>
                                            </label>
                                        </div>

                                        {/* ✅ Child Permissions */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pl-6">
                                            {permissions.map((permission) => (
                                                <label
                                                    key={permission}
                                                    className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border hover:shadow-sm transition cursor-pointer"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedPermissions.includes(permission)}
                                                        onChange={() => togglePermission(permission)}
                                                        className="rounded text-indigo-600 focus:ring-indigo-500"
                                                    />
                                                    <span className="text-sm text-gray-700 capitalize">
                                                        {permission
                                                            .replace(`${group}_`, '')
                                                            .replaceAll('_', ' ')}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* 💾 Save Button */}
                    <div className="mt-8 flex justify-end">
                        <button
                            onClick={handleSubmit}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg shadow transition"
                        >
                            Save Changes
                        </button>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}


