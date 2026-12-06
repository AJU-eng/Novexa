import { useFormikContext } from "formik";
import { FileText, Trash2 } from "lucide-react";

export default function UploadedDocuments() {
  const { values, setFieldValue } = useFormikContext();

  const handleDelete = (index) => {
    const updated = values.DocumentDetails.filter((_, i) => i !== index);

    setFieldValue("DocumentDetails", updated);
  };

  const formatSize = (bytes) => {
    if (!bytes) return "-";

    const kb = bytes / 1024;

    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }

    return `${(kb / 1024).toFixed(2)} MB`;
  };

  return (
<div className="max-h-[450px] overflow-y-auto">

  <table className="w-full border-separate border-spacing-0">

    <thead className="sticky top-0 bg-white z-10">

      <tr>

        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
          Document
        </th>

        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
          Type
        </th>

        <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
          Size
        </th>

        <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
          Action
        </th>

      </tr>

    </thead>

    <tbody>

      {values.DocumentDetails.map((doc, index) => (
        <tr
          key={index}
          className="group transition hover:bg-slate-50"
        >

          <td className="px-6 py-4 border-t border-slate-100">

            <div className="flex items-center gap-4">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                <FileText
                  size={20}
                  className="text-blue-600"
                />
              </div>

              <div>

                <h4 className="font-medium text-slate-800">
                  {doc.file_url?.name}
                </h4>

                <p className="text-sm ">
                  Uploaded Successfully
                </p>

              </div>

            </div>

          </td>

          <td className="border-t border-slate-100 px-6 py-4">

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {doc.doc_type}
            </span>

          </td>

          <td className="border-t border-slate-100 px-6 py-4 text-slate-500">

            {formatSize(doc.file_url?.size)}

          </td>

          <td className="border-t border-slate-100 px-6 py-4">

            <div className="flex justify-center">

              <button
                type="button"
                onClick={() => handleDelete(index)}
                className="
                rounded-lg
                p-2
                text-slate-400
                transition-all
                hover:bg-red-50
                hover:text-red-600
                "
              >
                <Trash2 size={18} />
              </button>

            </div>

          </td>

        </tr>
      ))}

    </tbody>

  </table>

</div>
  );
}