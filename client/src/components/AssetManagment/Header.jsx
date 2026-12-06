import { PlusCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";


export default function Header() {
    const nav=useNavigate()
    return (
        <div className="flex justify-end pr-10">
            <button
            onClick={()=>nav("/assetForm")}
                className="
    flex items-center gap-2
    rounded-xl
    bg-gradient-to-r from-blue-600 to-indigo-600
    px-6 py-3
    text-white font-medium
    shadow-lg
    transition
    hover:from-blue-700
    hover:to-indigo-700
    hover:shadow-xl
    active:scale-95
  "
            >
                <PlusCircle size={20} />
                New Asset
            </button>
        </div>
    )
}