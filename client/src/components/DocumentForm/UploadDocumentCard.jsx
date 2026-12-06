import { UploadCloud } from "lucide-react";
import { useFormikContext } from "formik";
import FormSelect from "../OnboardForm/FormSelect";

export default function UploadDocumentCard() {
  const { values, setFieldValue } = useFormikContext();

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    setFieldValue("CurrentDocument.file_url", file);
  };

  const handleAddDocument = () => {
    console.log("CurrentDocument:", values.CurrentDocument);

    const { doc_type, file_url } = values.CurrentDocument;

    if (!doc_type || !file_url) {
      alert("Please select a document type and choose a file.");
      return;
    }

    const newDocument = {
      doc_type,
      file_url,
    };

    const updatedDocuments = [
      ...values.DocumentDetails,
      newDocument,
    ];

    console.log("Updated Documents:", updatedDocuments);

    setFieldValue("DocumentDetails", updatedDocuments);

    console.log("Immediately after setFieldValue:", values.DocumentDetails);

    setFieldValue("CurrentDocument", {
      doc_type: "",
      file_url: null,
    });

    document.getElementById("document-upload").value = "";
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="border-b border-slate-200 px-6 py-5">
        <h2 className="text-xl font-semibold text-slate-800">
          Upload Document
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Upload employee documents one by one.
        </p>
      </div>

      <div className="p-6">

        <FormSelect
          name="CurrentDocument.doc_type"
          label="DOCUMENT TYPE"
          options={[
            { id: "aadhaar_card", name: "Aadhaar Card" },
            { id: "pan_card", name: "PAN Card" },
            { id: "passport", name: "Passport" },
            { id: "degree_certificate", name: "Degree Certificate" },
            { id: "experience_letter", name: "Experience Letter" },
            { id: "driving_license", name: "Driving License" },
            { id: "resume", name: "Resume" },
            { id: "other", name: "Other" },
          ]}
        />

        <label
          htmlFor="document-upload"
          className="
          mt-6
          flex
          h-56
          cursor-pointer
          flex-col
          items-center
          justify-center
          rounded-xl
          border-2
          border-dashed
          border-slate-300
          bg-slate-50
          transition
          hover:border-blue-500
          hover:bg-blue-50
          "
        >
          <UploadCloud
            size={42}
            className="text-blue-600"
          />

          <h3 className="mt-4 font-semibold text-slate-700">
            Drag & Drop your file
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            or click to browse
          </p>

          <p className="mt-1 text-xs text-slate-400">
            PDF • PNG • JPG • JPEG (Max 5 MB)
          </p>

          <input
            id="document-upload"
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {values.CurrentDocument?.file_url && (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-medium text-green-700">
              Selected File
            </p>

            <div className="mt-2 flex items-center gap-3">
              <UploadCloud size={18} className="text-green-600 shrink-0" />

              <p
                className="flex-1 truncate text-sm text-slate-700"
                title={values.CurrentDocument.file_url.name}
              >
                {values.CurrentDocument.file_url.name}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleAddDocument}
          className="
          mt-6
          h-12
          w-full
          rounded-xl
          bg-blue-600
          font-semibold
          text-white
          transition
          hover:bg-blue-700
          "
        >
          + Add Document
        </button>

      </div>

    </div>
  );
}