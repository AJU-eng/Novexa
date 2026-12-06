import { X, Building2 } from "lucide-react";
import { useState } from "react";
import axios from "axios";
import "react-toastify"
import { toast } from "react-toastify";
export default function AddDepartmentModal({
    open,
    onClose,
    onSave,
}) {
    const [department, setDepartment] = useState("");
    const [loading, setLoading] = useState(false);

    if (!open) return null;

    const handleSave = async () => {
        if (!department.trim()) return;

        try {
            setLoading(true);

            const res = await axios.post(
                "http://localhost:8080/v1/createDept",
                {
                    name: department,
                }
            );

            // Notify parent component
            onSave(res.data);

            setDepartment("");
            onClose();
        } catch (err) {
            console.error(err);
            toast.error("Failed to create department");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm">
            <div className="flex justify-center pt-16">
                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-xl">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                                <Building2 size={20} className="text-blue-700" />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    Add Department
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Create a new department.
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="rounded-lg p-2 hover:bg-gray-100"
                        >
                            <X size={18} />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="space-y-5 p-6">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Department Name
                            </label>

                            <input
                                autoFocus
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                placeholder="e.g. Research & Development"
                                className="h-11 w-full rounded-lg border border-slate-200 px-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}