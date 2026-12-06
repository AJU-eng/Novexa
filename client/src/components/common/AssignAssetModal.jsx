import { X, Package2 } from "lucide-react";
import { Formik, Form } from "formik";
import * as Yup from "yup";
import FormInput from "../OnboardForm/FormInput";
import FormDate from "../OnboardForm/FormDate";

const validationSchema = Yup.object({
    employee_id: Yup.string().required("Employee ID is required"),
    assigned_at: Yup.string().required("Assignment date is required"),
});

export default function AssignAssetModal({
    open,
    onClose,
    onSubmit,
    asset,
}) {
    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-5">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                            <Package2 size={22} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-slate-900">
                                Assign Asset
                            </h2>

                            <p className="mt-1 text-sm text-slate-500">
                                Assign this asset to an employee.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-slate-700"
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Asset Summary */}
                <div className="border-b border-slate-200 bg-slate-50/60 px-6 py-4">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            Asset
                        </p>

                        <div className="mt-2 flex items-center justify-between">
                            <div>
                                <h3 className="font-semibold text-slate-800">
                                    {asset?.asset_name || "Dell Latitude 5440"}
                                </h3>

                                <p className="text-sm text-slate-500">
                                    {asset?.asset_code || "LAP-001"}
                                </p>
                            </div>

                            <span className="rounded-full bg-emerald-100 p-[0.8rem] text-xs font-semibold text-emerald-700">
                                {asset?.status || "Available"}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <Formik
                    initialValues={{
                        asset_id:asset.id,
                        employee_id: "",
                        assigned_at: "",
                    }}
                    validationSchema={validationSchema}
                    onSubmit={(values) => onSubmit(values)}
                >
                    <Form className="space-y-6 p-6">

                        <FormInput
                            label="Employee ID"
                            name="employee_id"
                            placeholder="Enter Employee ID"
                            required
                        />

                        <FormDate
                            label="Assignment Date"
                            name="assigned_at"
                            required
                        />

                        {/* Footer */}
                        <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">

                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-xl border border-slate-300 px-5 py-2.5 font-medium text-slate-700 transition hover:bg-slate-100"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="rounded-xl bg-blue-600 px-5 py-2.5 font-medium text-white shadow-sm transition hover:bg-blue-700"
                            >
                                Assign Asset
                            </button>

                        </div>

                    </Form>
                </Formik>

            </div>
        </div>
    );
}