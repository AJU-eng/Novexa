import { X, BriefcaseBusiness } from "lucide-react";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createDesignation } from "../../redux/slices/designation/designationThunk";
import { toast } from "react-toastify";

export default function AddDesignationModal({
    open,
    onClose,
    onSave,
    departments = [],
}) {
    const [designation, setDesignation] = useState("");
    const [department, setDepartment] = useState("");
    const dispatch = useDispatch()

    if (!open) return null;

    const handleSave = () => {
        if (!designation.trim() || !department) return;

        dispatch(createDesignation({ name: designation, department_id: department }))
        toast.success("designation added")
        onClose()
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm">

            <div className="flex justify-center pt-16">

                <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.08)]">

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">

                        <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100">
                                <BriefcaseBusiness
                                    size={20}
                                    className="text-blue-700"
                                />
                            </div>

                            <div>
                                <h2 className="font-semibold text-slate-800">
                                    Add Designation
                                </h2>

                                <p className="text-sm text-gray-500">
                                    Create a new designation.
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
                                Department
                            </label>

                            <select
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="">Select Department</option>

                                {departments?.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>

                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Designation Name
                            </label>

                            <input
                                autoFocus
                                value={designation}
                                onChange={(e) => setDesignation(e.target.value)}
                                placeholder="e.g. Senior Software Engineer"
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
                            className="rounded-lg bg-blue-700 px-5 py-2 text-sm font-medium text-white hover:bg-blue-800"
                        >
                            Save
                        </button>

                    </div>

                </div>

            </div>

        </div>
    );
}