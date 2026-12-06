// import { Eye, MoreHorizontal, MoreVertical, Pencil, Trash2 } from "lucide-react";
// import { imageUrl } from "../../redux/services/axios";

// export default function EmployeeRow({ employee }) {
//   const statusStyles = {
//     Active: "bg-green-100 text-green-700",
//     "On Leave": "bg-orange-100 text-orange-700",
//     Remote: "bg-blue-100 text-blue-700",
//   };

//   const dotStyles = {
//     Active: "bg-green-500",
//     "On Leave": "bg-orange-500",
//     Remote: "bg-blue-500",
//   };

//   console.log(employee);


//   return (
//     <tr className="border-b border-gray-100 transition hover:bg-slate-50">

//       {/* Employee */}
//       <td className="px-4 py-3">
//         <div className="flex items-center gap-3">

//           <img
//             src= {`${imageUrl}/${employee?.photo}`}
//             alt={employee.name}
//             className="h-9 w-9 rounded-full object-cover"
//           />

//           <div>
//             <h4 className="text-sm font-medium text-slate-900">
//               {employee?.f_name + " " + employee.M_name + " " + employee.L_name}
//             </h4>

//             <p className="mt-0.5 text-xs text-slate-500">
//               {employee.id}
//             </p>
//           </div>

//         </div>
//       </td>

//       {/* Department */}
//       <td className="px-4 py-3 text-sm text-slate-600">
//         {employee.email}
//       </td>
//       <td className="px-4 py-3 text-sm text-slate-600">
//         {employee.phone_number}
//       </td>
//       <td className="px-4 py-3 text-sm text-slate-600">
//         {employee.department}
//       </td>

//       {/* Designation */}
//       <td className="px-4 py-3 text-sm text-slate-600">
//         {employee.designation}
//       </td>

//       {/* Status */}
//       <td className="px-4 py-3">
//         <span
//           className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[employee.status]}`}
//         >
//           {employee.status}
//         </span>
//       </td>

//       {/* Joining Date */}
//       <td className="px-4 py-3 text-sm text-slate-500">
//         {employee.joining_date}
//       </td>

//       {/* Actions */}
//       <td className="px-4 py-3">
//         <div className="flex items-center gap-1">

//           <MoreVertical />

//         </div>
//       </td>

//     </tr>
//   );
// }

import { useState, useRef, useEffect } from "react";
import { MoreVertical, Eye, Pencil, Trash2, Blocks, BlocksIcon, Ban } from "lucide-react";
import { imageUrl } from "../../redux/services/axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { getEmployees, suspendEmployee } from "../../redux/slices/user/userThunk";

export default function EmployeeRow({ employee }) {
  const navigate = useNavigate();
  const dispatch = useDispatch()
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const statusStyles = {
    Active: "bg-green-100 text-green-700",
    SUSPENDED: "bg-red-100 text-red-700",
    "On Leave": "bg-orange-100 text-orange-700",
    Remote: "bg-blue-100 text-blue-700",
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <tr className="border-b border-gray-100 transition hover:bg-slate-50">
      {/* Employee */}
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <img
            src={`${imageUrl}/${employee?.photo}`}
            alt={employee.f_name}
            className="h-9 w-9 rounded-full object-cover"
          />

          <div>
            <h4 className="text-sm font-medium text-slate-900">
              {employee?.f_name} {employee?.M_name} {employee?.L_name}
            </h4>

            <p className="mt-0.5 text-xs text-slate-500">
              {employee.id}
            </p>
          </div>
        </div>
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        {employee.email}
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        {employee.phone_number}
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        {employee.department}
      </td>

      <td className="px-4 py-3 text-sm text-slate-600">
        {employee.designation}
      </td>

      <td className="px-4 py-3">
        <span
          className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium ${statusStyles[employee.status]
            }`}
        >
          {employee.status}
        </span>
      </td>

      <td className="px-4 py-3 text-sm text-slate-500">
        {employee.joining_date}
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
                onClick={() => navigate(`/ViewProfile/${employee.id}`)}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 transition hover:bg-gray-50"
              >
                <Eye size={15} />
                View
              </button>


              {employee.status != "SUSPENDED" ? <button
                onClick={async () => {
                  const response = await dispatch(suspendEmployee(employee.id)).unwrap();

                  if (response.status == 200) {
                    dispatch(getEmployees())
                  }
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
              >
                <Ban size={15} />
                Suspend
              </button> : <button
                disabled={true}
                onClick={async () => {
                  const response = await dispatch(suspendEmployee(employee.id)).unwrap();

                  if (response.status == 200) {
                    dispatch(getEmployees())
                  }
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 transition
             hover:bg-red-50
             disabled:cursor-not-allowed
             disabled:opacity-50
             disabled:hover:bg-white"
              >
                <Ban size={15} />
                SUSPENDED
              </button>}

            </div>
          )}
        </div>
      </td>
    </tr>
  );
}