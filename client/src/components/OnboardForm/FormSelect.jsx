// import { ChevronDown } from "lucide-react";
// import { useField } from "formik";

// export default function FormSelect({
//   label,
//   options,
//   required = false,
//   ...props
// }) {
//   const [field, meta] = useField(props);

//   return (
//     <div>
//       <label className="block mb-1.5 text-sm font-medium text-slate-700">
//         {label}
//         {required && (
//           <span className="ml-1 text-red-500">*</span>
//         )}
//       </label>

//       <div className="relative">

//         <select
//           {...field}
//           {...props}
//           className={`
//             appearance-none
//             w-full
//             h-10
//             rounded-lg
//             border
//             bg-white
//             px-3
//             pr-10
//             text-sm
//             outline-none
//             ${
//               meta.touched && meta.error
//                 ? "border-red-500"
//                 : "border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//             }
//           `}
//         >
//           <option value="">Select</option>

//           {options.map((item) => (
//             <option key={item} value={item}>
//               {item}
//             </option>
//           ))}
//         </select>

//         <ChevronDown
//           size={16}
//           className="
//             absolute
//             right-3
//             top-1/2
//             -translate-y-1/2
//             text-gray-500
//             pointer-events-none
//           "
//         />

//       </div>

//       {meta.touched && meta.error && (
//         <p className="mt-1 text-sm text-red-500">
//           {meta.error}
//         </p>
//       )}
//     </div>
//   );
// }

// import { ChevronDown, Plus } from "lucide-react";
// import { useField } from "formik";

// export default function FormSelect({
//   label,
//   options,
//   required = false,
//   onAdd,
//   ...props
// }) {
//   const [field, meta] = useField(props);

//   return (
//     <div>
//       <label className="block mb-1.5 text-sm font-medium text-slate-700">
//         {label}
//         {required && <span className="ml-1 text-red-500">*</span>}
//       </label>

//       <div className="flex items-center gap-2">

//         <div className="relative flex-1">

//           <select
//             {...field}
//             {...props}
//             className={`
//               appearance-none
//               w-full
//               h-10
//               rounded-lg
//               border
//               bg-white
//               px-3
//               pr-10
//               text-sm
//               outline-none
//               ${meta.touched && meta.error
//                 ? "border-red-500"
//                 : "border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
//               }
//             `}
//           >
//             <option value="">Select</option>

//             {options.map((item) => (
//               <option key={item} value={item}>
//                 {item}
//               </option>
//             ))}
//           </select>

//           <ChevronDown
//             size={16}
//             className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
//           />

//         </div>

//         {onAdd && (
//           <button
//             type="button"
//             onClick={onAdd}
//             title={`Add ${label}`}
//             className="
//               flex
//               h-10
//               w-10
//               items-center
//               justify-center
//               rounded-lg
//               border
//               border-slate-300
//               bg-white
//               text-slate-600
//               transition-all
//               duration-200
//               hover:border-blue-600
//               hover:bg-blue-50
//               hover:text-blue-600
//               active:scale-95
//               focus:outline-none
//               focus:ring-2
//               focus:ring-blue-200
//             "
//           >
//             <Plus size={18} strokeWidth={2.2} />
//           </button>
//         )}

//       </div>

//       {meta.touched && meta.error && (
//         <p className="mt-1 text-sm text-red-500">
//           {meta.error}
//         </p>
//       )}
//     </div>
//   );
// }

import { ChevronDown, MoreVertical, Plus, Pencil, Trash2 } from "lucide-react";
import { useField } from "formik";
import { useEffect, useRef, useState } from "react";

export default function FormSelect({
  label,
  options,
  isManage,
  required = false,
  onAdd,
  onEdit,
  onDelete,
  onChangeValue,
  ...props
}) {
  const [field, meta] = useField(props);

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (!menuRef.current?.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", close);

    return () =>
      document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (options) {


      console.log(Array.isArray(options), "hdfdfd");

    }
  }, [])

  return (
    <div>
      <label className="block mb-1.5 text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-1 text-red-500">*</span>
        )}
      </label>

      <div className="flex items-center gap-2">

        {/* Select */}

        <div className="relative flex-1">

          <select
            {...field}
            {...props}
            className={`
              appearance-none
              w-full
              h-10
              rounded-lg
              border
              bg-white
              px-3
              pr-10
              text-sm
              outline-none
              ${meta.touched && meta.error
                ? "border-red-500"
                : "border-gray-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              }
            `}
            onChange={(e) => {
              field.onChange(e);          // Update Formik
              onChangeValue?.(e.target.value); // Send selected id to parent
            }}
          >
            <option value="">Select</option>

            {Array.isArray(options) && options?.map((item) => (
              <option
                key={item.id}
                value={item?.id}
              >
                {item?.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none"
          />

        </div>

        {/* Command Menu */}
        {isManage && (

          <div
            className="relative"
            ref={menuRef}
          >

            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className="
              flex
              h-10
              w-10
              items-center
              justify-center
              rounded-lg
              border
              border-slate-300
              bg-white
              hover:bg-slate-100
            "
            >
              <MoreVertical size={18} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 z-50 mt-2 w-44 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onAdd?.();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-slate-100"
                >
                  <Plus size={16} />
                  Add
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(field.value);
                  }}
                  disabled={!field.value}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Pencil size={16} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.(field.value);
                  }}
                  disabled={!field.value}
                  className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Delete
                </button>

              </div>
            )}

          </div>
        )}

      </div>

      {meta.touched && meta.error && (
        <p className="mt-1 text-sm text-red-500">
          {meta.error}
        </p>
      )}
    </div>
  );
}