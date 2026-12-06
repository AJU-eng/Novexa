

import { useState, useRef, useEffect } from "react";
import { MoreVertical, Eye, Pencil, Trash2, Blocks, BlocksIcon, Ban, UserPlus, UserMinus, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Row({ data,onEdit,onConvert }) {

    const [open, setOpen] = useState(false)
    const navigate = useNavigate()
    const menuRef = useRef()


    const statusStyles = {
        New: "bg-blue-100 text-blue-700",
        Contacted: "bg-sky-100 text-sky-700",
        Qualified: "bg-green-100 text-green-700",
        Proposal: "bg-violet-100 text-violet-700",
        Negotiation: "bg-amber-100 text-amber-700",
        Converted: "bg-emerald-100 text-emerald-700",
        Lost: "bg-red-100 text-red-700",
    };
    return (
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Employee */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">

                    <div>
                        <h4 className="text-sm font-medium text-slate-900">
                            {data?.id}

                        </h4>
                    </div>
                </div>
            </td>
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">

                    <div>
                        <h4 className="text-sm font-medium text-slate-900">
                            {data?.name}

                        </h4>
                    </div>
                </div>
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.institution}
                {/* {formatDate(employee?.attendance_date)} */}
            </td>
            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.institution_type}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.email}
                {/* {new Date(employee?.check_in?.String).toLocaleTimeString("en-IN", options)} */}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.phone}
                {/* {formatTime(employee.check_out) == "Invalid Date" ? 'not punched out' : formatTime(employee.check_out)} */}
                {/* {new Date(employee?.check_out?.String).toLocaleTimeString("en-IN", options)} */}
            </td>
            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.contract_value}
            </td>
            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.billing_cycle}
            </td>




            <td className="px-4 py-3">
                <div className="">

                    <span
                        className={`inline-flex items-center justify-center rounded-full px-4 py-2 min-w-[110px] text-sm font-semibold ${statusStyles[data?.status] || "bg-gray-100 text-gray-700"
                            }`}
                    >
                        {data?.status}
                    </span>
                </div>
            </td>

            <td className="relative px-4 py-3">
                <div ref={menuRef}>
                    <button
                        onClick={() => setOpen(!open)}
                        className="rounded-md p-1.5 transition hover:bg-gray-100"
                    >
                        <MoreVertical size={18} />
                    </button>

                    {open && (
                        <div className="absolute right-0 z-50 mt-1 w-36 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">

                            <button
                                onClick={() => {
                                    onEdit(data)
                                   
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm  transition hover:bg-gray-100"
                            >
                                <Pencil size={15} />
                                Edit
                            </button>


                            {data.status !== "converted" ? <button
                                onClick={() => {
                                    onConvert(data)
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm  transition hover:bg-gray-100"
                            >
                                <Ban size={15} />
                                Suspend
                            </button> : <button

                                onClick={() => {
                                    
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition
                        hover:bg-red-50
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                        disabled:hover:bg-white"
                            >
                                <UserPlus size={15} />
                                Allocate
                            </button>}

                        </div>
                    )}
                </div>
            </td>

        </tr>
    );
}