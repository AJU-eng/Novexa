// DocumentsSection.jsx

import {
  FileText,
  Download,
  Eye,
} from "lucide-react";

import SectionCard from "./SectionCard";
import { imageUrl } from "../../redux/services/axios";


export default function DocumentsSection({ data }) {
  // const documents = [
  //   {
  //     type: "Aadhaar Card",
  //     file: "aadhaar.pdf",
  //   },
  //   {
  //     type: "PAN Card",
  //     file: "pan.pdf",
  //   },
  //   {
  //     type: "Resume",
  //     file: "resume.pdf",
  //   },
  //   {
  //     type: "Offer Letter",
  //     file: "offer_letter.pdf",
  //   },
  // ];
  // const documents = data?.map((item) => ({ type: item.doc_type, file: `${imageUrl}/${item.file_url}` }))
  const documents = (data ?? []).map((item) => ({
    type: item.doc_type,
    file: `${imageUrl}/${item.file_url.replace(/\\/g, "/")}`,
  }));

  console.log(documents);
  console.log(typeof (data), "type");

  // const documents=[]
  return (
    <SectionCard
      title="Documents"
      description="Uploaded employee documents."
      icon={<FileText size={20} />}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">

        {documents.map((doc) => (
          <DocumentCard
            key={doc.type}
            {...doc}
          />
        ))}

      </div>
    </SectionCard>
  );
}

function DocumentCard({ type, file }) {

  const handleView = () => {
    window.open(file, "_blank", "noopener,noreferrer");
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(file);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.split("/").pop();
      document.body.appendChild(a);
      a.click();

      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-blue-200 hover:shadow-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <FileText size={18} />
          </div>

          <div>
            <p className="text-sm font-semibold text-gray-900">
              {type?.replaceAll("_", " ")}
            </p>

            <p className="text-xs text-gray-500">
              {file?.split("/").pop()}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleView}
            className="rounded-lg border p-2 transition hover:bg-gray-50"
            title="View"
          >
            <Eye size={16} />
          </button>

          <button
            onClick={handleDownload}
            className="rounded-lg border p-2 transition hover:bg-gray-50"
            title="Download"
          >
            <Download size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}