import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";
import Row from "./Row";
// import { getEmployeeAttendances } from "../../redux/slices/user/userThunk";
// import Row from "./Row";
// import AssignAssetModal from "../common/AssignAssetModal";
// import RemarksModal from "./Remarks";
// import { allocateAsset,deallocateAsset, readAsset } from "../../redux/slices/Asset/assetThunk";

export default function ClientsTable({ leads,onEdit,onConvert }) {
    
    
    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <table className="w-full">

                <thead className="bg-slate-50">

                    <tr className="text-left">

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            ID
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Name
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Institution
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Institution type
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Email
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Phone number
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Contract Value
                        </th>

                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Billing Cycle
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Status
                        </th>
                        <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                            Action
                        </th>








                    </tr>

                </thead>

                <tbody>
                    {leads?.map((lead) => (
                        <Row
                            data={lead}
                            onEdit={onEdit}
                            onConvert={onConvert}
                        />
                    ))}
                </tbody>

            </table>

            {/* Footer */}

            <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">

                <p className="text-sm text-slate-500">
                    Showing <span className="font-medium">1–10</span> of{" "}
                    <span className="font-medium">248</span>
                </p>

                <div className="flex items-center gap-1">

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &lt;
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
                        1
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        2
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        3
                    </button>

                    <span className="px-1 text-slate-400">...</span>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-slate-100">
                        25
                    </button>

                    <button className="flex h-8 w-8 items-center justify-center rounded-md border hover:bg-slate-100">
                        &gt;
                    </button>

                </div>

            </div>
        </div>
    );
}