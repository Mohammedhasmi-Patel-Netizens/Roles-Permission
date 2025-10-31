import { useEffect, useState } from "react";
import { Head, Link } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import axios from "axios";
import { Eye, Edit, Trash2, Plus } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function RolesIndex() {
  const [data, setData] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roleName, setRoleName] = useState("");
  const [roleId, setRoleId] = useState(null);
  const [loading, setLoading] = useState(false);

  const columnHelper = createColumnHelper();

  const fetchRoles = async () => {
    try {
      const res = await axios.get("/roles/list");
      setData(res.data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load roles");
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!roleName.trim()) return toast.error("Role name is required");

    setLoading(true);
    try {
      await axios.post("/roles/save", {
        role_name: roleName,
        role_id: roleId,
      });

      toast.success(roleId ? "Role updated successfully!" : "Role created successfully!");
      setRoleName("");
      setRoleId(null);
      setIsModalOpen(false);
      fetchRoles();
    } catch (error) {
      console.error(error);
      toast.error("Failed to save role");
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setRoleName("");
    setRoleId(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (role) => {
    console.log("Editing role:", role);
    setRoleName(role.role_name);
    setRoleId(role.id);
    setIsModalOpen(true);
  };

 
  const handleDeleteClick = async (roleId) => {
    if (!confirm("Are you sure you want to delete this role?")) return;

    try {
      const res = await axios.delete(`/roles/${roleId}`);

      if (res.data.status === "success") {
        toast.success(res.data.message);
        fetchRoles(); // Refresh table
      } else {
        toast.error(res.data.message || "Failed to delete role");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error deleting role");
    }
};

  const columns = [
    columnHelper.accessor("sr_no", {
      header: "Sr No",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("role_name", {
      header: "Role Name",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("created_at", {
      header: "Created At",
      cell: (info) => info.getValue(),
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          {/* View Permissions */}
          <Link
            href={`/roles/${row.original.id}/permissions`}
            className="text-blue-600 hover:text-blue-800"
          >
            <Eye size={18} />

          </Link>

          {/* Edit */}
          <button
            className="text-green-600 hover:text-green-800"
            onClick={() => handleEditClick(row.original)}
          >
            <Edit size={18} />
          </button>

          {/* Delete */}
          <button
            className="text-red-600 hover:text-red-800"
            onClick={() => handleDeleteClick(row.original.id)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <AuthenticatedLayout
      header={
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold leading-tight text-gray-800">
            Manage Roles
          </h2>
          <button
            onClick={handleAddClick}
            className="flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            <Plus size={16} /> Add Role
          </button>
        </div>
      }
    >
      <Head title="Manage Roles" />
      <Toaster position="top-right" />

      <div className="py-10 max-w-6xl mx-auto">
        <div className="bg-white shadow sm:rounded-lg p-6">
          {/* Table */}
          <table className="min-w-full border border-gray-200 divide-y divide-gray-200">
            <thead className="bg-gray-100">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="px-4 py-2 text-left text-sm font-semibold text-gray-700"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody className="divide-y divide-gray-100">
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2 text-sm text-gray-700">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {data.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              No roles found. Click <b>“Add Role”</b> to create one.
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {roleId ? "Edit Role" : "Add New Role"}
            </h3>
            <form onSubmit={handleSaveRole}>
              <input
                type="text"
                placeholder="Enter role name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring focus:ring-indigo-200"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setRoleName("");
                    setRoleId(null);
                  }}
                  className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
                >
                  {loading ? "Saving..." : roleId ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
