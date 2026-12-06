import { Camera } from "lucide-react";
import UploadPhoto from "../OnboardForm/UploadPhoto";

export default function ProfileCard() {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-5">

      <div className="flex flex-col items-center">

       

        <button type="button" className="mt-4 text-sm text-blue-700 font-medium">
          <UploadPhoto/>
        </button>

      </div>

      <div className="mt-8 space-y-4">

       

       

      </div>

    </div>
  );
}