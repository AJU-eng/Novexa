import UploadDocumentCard from "../DocumentForm/UploadDocumentCard";
import UploadedDocuments from "../DocumentForm/UploadDocuments";
import VerificationPolicyCard from "../DocumentForm/Verification";

export default function DocumentForm() {
  return (
    <div className="space-y-6">

      <div className="grid grid-cols-12 gap-6">

        <div className="col-span-12 lg:col-span-4">
          <UploadDocumentCard />
        </div>

        <div className="col-span-12 lg:col-span-8">
          <UploadedDocuments />
        </div>

      </div>

      <VerificationPolicyCard />

    </div>
  );
}