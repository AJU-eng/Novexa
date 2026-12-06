

import { useState, useRef, useEffect } from "react";
import { MoreVertical, Eye, Pencil, Trash2, Blocks, BlocksIcon, Ban, UserPlus, UserMinus } from "lucide-react";
import { imageUrl } from "../../redux/services/axios";
import { useNavigate } from "react-router-dom";

export default function Row({ data, onAllocate, onDeallocate }) {
    console.log(data);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };
    const [open, setOpen] = useState(false)
    const navigate = useNavigate()
    const menuRef = useRef()
   

    const statusStyles = {
        Available: "bg-green-100 text-green-700",
        Assigned: "bg-blue-100 text-blue-700",
        Maintenance: "bg-amber-100 text-amber-700",
        Retired: "bg-red-100 text-red-700",
        Lost: "bg-rose-100 text-rose-700",
        Damaged: "bg-orange-100 text-orange-700",
    };
    return (
        <tr className="border-b border-gray-100 transition hover:bg-slate-50">
            {/* Employee */}
            <td className="px-4 py-3">
                <div className="flex items-center gap-3">

                    <div>
                        <h4 className="text-sm font-medium text-slate-900">
                            {data?.asset_name}
                        </h4>

                        <p className="mt-0.5 text-xs text-slate-500">
                            {data?.model}
                        </p>
                    </div>
                </div>
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.asset_code}
                {/* {formatDate(employee?.attendance_date)} */}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.serial_number}
                {/* {new Date(employee?.check_in?.String).toLocaleTimeString("en-IN", options)} */}
            </td>

            <td className="px-4 py-3 text-sm text-slate-600">
                {formatDate(data?.purchased_date)}
                {/* {formatTime(employee.check_out) == "Invalid Date" ? 'not punched out' : formatTime(employee.check_out)} */}
                {/* {new Date(employee?.check_out?.String).toLocaleTimeString("en-IN", options)} */}
            </td>
            <td className="px-4 py-3 text-sm text-slate-600">
                {data?.purchased_cost}
            </td>



            <td className="px-4 py-3">
                <div className="flex justify-center items-center">

                    <span
                        className={`inline-flex items-center justify-center rounded-full px-4 py-2 min-w-[110px] text-sm font-semibold ${statusStyles[data?.status] || "bg-gray-100 text-gray-700"
                            }`}
                    >
                        {data?.status}
                    </span>
                </div>
            </td>
            <td className="px-4 py-3">
                <div className="flex justify-center items-center">

                    --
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




                            {data.status == "Assigned" ? <button
                                onClick={() => {
                                    onDeallocate(data)
                                    setOpen(false)
                                }}
                                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
                            >
                                <Ban size={15} />
                                Deallocate
                            </button> : <button

                                onClick={() => {
                                    onAllocate(data)
                                    setOpen(false)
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