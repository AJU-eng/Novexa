import { UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

export default function DirectoryHeader({ employees }) {
  const [headCount, setHeadCount] = useState(null)
  const [activeCount, setactiveCount] = useState(null)
  const [leaveCount, setleaveCount] = useState(null)
  const [remoteCount, setremoteCount] = useState(null)

  const nav = useNavigate()
  useEffect(() => {
    if (employees) {
      setHeadCount(employees.length)
    }
  }, [employees])
  return (
    <div className="flex items-center justify-between">

      <div>



      </div>

      <button
        className="
          flex items-center gap-2
          rounded-lg
          bg-blue-700
          px-4
          py-2.5
          text-sm
          font-medium
          text-white
          shadow-sm
          transition
          hover:bg-blue-800
          cursor-pointer
        "
        onClick={() => {
          nav("/add_employees")
        }}
      >
        <UserPlus size={17} />

        Onboard Employee
      </button>

    </div>
  );
}