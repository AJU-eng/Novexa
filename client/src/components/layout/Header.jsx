import {
  Bell,
  Settings,
  Search,
  SunMedium,
  ChevronDown,
} from "lucide-react";
import { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { imageUrl } from "../../redux/services/axios";

export default function Header() {
  const nav=useNavigate()
  const userDetails=useSelector((state)=>state.auth.user.data)
  useEffect(()=>{
    console.log(userDetails?.data);
    
  },[userDetails])

  return (
    <header className="bg-white border-b border-gray-200 px-8 py-4">

      <div className="flex items-center justify-between">

        {/* Left */}

        <div className="flex items-center gap-6">

          {/* Search */}

          <div className="relative w-[420px]">

            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search tasks, docs, or people..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white"
            />

          </div>

        </div>

        {/* Right */}

        <div className="flex items-center gap-5">

          {/* Notification */}

          <button className="relative rounded-xl p-2 hover:bg-gray-100 transition">

            <Bell
              size={20}
              className="text-gray-600"
            />

            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500"></span>

          </button>

          {/* Settings */}

          <button className="rounded-xl p-2 hover:bg-gray-100 transition">

            <Settings
              size={20}
              className="text-gray-600"
            />

          </button>

          {/* Weather */}

          <div className="hidden lg:flex items-center gap-3 rounded-xl border border-gray-200 bg-blue-50 px-4 py-2">

            <div className="rounded-lg bg-white p-2">

              <SunMedium
                size={18}
                className="text-yellow-500"
              />

            </div>

            <div>

              <p className="text-sm font-semibold text-gray-800">
                72°F
              </p>

              <p className="text-xs text-gray-500">
                San Francisco
              </p>

            </div>

          </div>

          {/* User */}

          <button onClick={()=>nav(`/ViewProfile/${userDetails.Id}`)} className="flex items-center gap-3 rounded-xl px-2 py-1 hover:bg-gray-100 transition">

            <img
              // src="https://i.pravatar.cc/100?img=15"
              src={`${imageUrl}/${userDetails?.Photo}`}
              alt="avatar"
              className="h-11 w-11 rounded-full object-cover"
            />

            <div className="hidden md:block text-left">

              <h4 className="text-sm font-semibold text-gray-800">
                {userDetails?.FName+" "+userDetails?.MName+" "+userDetails?.LName}
              </h4> 

              <p className="text-xs text-gray-500">
                {userDetails?.Role}
              </p>

            </div>

            <ChevronDown
              size={18}
              className="hidden md:block text-gray-500"
            />

          </button>

        </div>

      </div>

    </header>
  );
}