import { useEffect, useState } from "react";
import { Head, usePage } from "@inertiajs/react";
import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
} from "@tanstack/react-table";
import axios from "axios";
import { Edit, Trash2, Plus } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function UsersIndex() {
  const { props } = usePage();
  const { permissions } = props.auth || {};

  const [data, setData] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: "",
    email: "",
    password: "",
    role_id: "",
  });

  const columnHelper = createColumnHelper();

  // === Fetch users ===
  const fetchUsers = async () => {
    try {
      const res = await axios.get("/users/list");
      setData(res.data);
    } catch {
      toast.error("Failed to load users");
    }
  };

  // === Fetch roles ===
  const fetchRoles = async () => {
    try {
      const res = await axios.get("/roles/list");
      setRoles(res.data);
    } catch {
      toast.error("Failed to load roles");
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchRoles();
  }, []);

  // === Save / Update user ===
  const handleSaveUser = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim())
      return toast.error("Name and Email are required");

    setLoading(true);
    try {
      await axios.post("/users/save", form);
      toast.success(form.id ? "User updated successfully!" : "User created successfully!");
      setIsModalOpen(false);
      setForm({ id: null, name: "", email: "", password: "", role_id: "" });
      fetchUsers();
    } catch (error) {
      toast.error("Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  const handleAddClick = () => {
    setForm({ id: null, name: "", email: "", password: "", role_id: "" });
    setIsModalOpen(true);
  };

  const handleEditClick = (user) => {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      password: "",
      role_id: user.roles?.[0]?.id || "",
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (id) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      const res = await axios.delete(`/users/${id}`);
      if (res.data.status === "success") {
        toast.success(res.data.message);
        fetchUsers();
      } else {
        toast.error(res.data.message || "Failed to delete user");
      }
    } catch {
      toast.error("Error deleting user");
    }
  };

  // === Define table columns ===
  const columns = [
    columnHelper.accessor("sr_no", {
      header: "Sr No",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("name", {
      header: "Name",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("email", {
      header: "Email",
      cell: (info) => info.getValue(),
    }),
    columnHelper.accessor("roles", {
      header: "Role",
      cell: (info) => info.getValue()?.[0]?.role_name || "-",
    }),
    columnHelper.display({
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex space-x-2">
          {permissions?.includes("user_edit") && (
            <button
              className="text-green-600 hover:text-green-800"
              onClick={() => handleEditClick(row.original)}
            >
              <Edit size={18} />
            </button>
          )}
          {permissions?.includes("user_delete") && (
            <button
              className="text-red-600 hover:text-red-800"
              onClick={() => handleDeleteClick(row.original.id)}
            >
              <Trash2 size={18} />
            </button>
          )}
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
            Manage Users
          </h2>
          {permissions?.includes("user_create") && (
            <button
              onClick={handleAddClick}
              className="flex items-center gap-1 px-3 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
            >
              <Plus size={16} /> Add User
            </button>
          )}
        </div>
      }
    >
      <Head title="Manage Users" />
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
              No users found. {permissions?.includes("user_create") && (
                <>Click <b>“Add User”</b> to create one.</>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 shadow-lg w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">
              {form.id ? "Edit User" : "Add New User"}
            </h3>
            <form onSubmit={handleSaveUser}>
              <input
                type="text"
                placeholder="Enter name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 focus:outline-none focus:ring focus:ring-indigo-200"
              />
              <input
                type="email"
                placeholder="Enter email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 focus:outline-none focus:ring focus:ring-indigo-200"
              />
              {!form.id && (
                <input
                  type="password"
                  placeholder="Enter password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 mb-3 focus:outline-none focus:ring focus:ring-indigo-200"
                />
              )}
              <select
                value={form.role_id}
                onChange={(e) => setForm({ ...form, role_id: e.target.value })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 mb-4 focus:outline-none focus:ring focus:ring-indigo-200"
              >
                <option value="">Select Role</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.role_name}
                  </option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setForm({ id: null, name: "", email: "", password: "", role_id: "" });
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
                  {loading ? "Saving..." : form.id ? "Update" : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AuthenticatedLayout>
  );
}
