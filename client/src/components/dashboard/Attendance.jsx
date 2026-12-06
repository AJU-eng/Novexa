
import { Clock, LogIn, LogOut } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { PunchAttendance, PunchGetData } from "../../redux/slices/user/userThunk";
import { formatPunchTime } from "../../utils/attendanceTime";

export default function AttendanceCard() {
  const dispatch = useDispatch()
  const attendance_id = useSelector((state) => state.user.AttendanceId.attendance_id)
  const punchData = useSelector((state) => state.user.PunchData)
  const loading = useSelector((state) => state.user.loading)

  const userDetails = useSelector((state) => state.auth.user.data)

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject("Geolocation is not supported.");
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => reject(error),
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  const handlePunchIn = async () => {
    try {
      const { latitude, longitude } = await getLocation();

      const payload = {
        id: attendance_id || null,
        emp_id: userDetails.Id,
        date: new Date().toISOString().split("T")[0],
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        current_timestamp: new Date()
          .toISOString()
          .replace("T", " ")
          .substring(0, 19),
      };
      console.log(payload);

     await dispatch(PunchAttendance(payload))

     dispatch(PunchGetData(userDetails?.Id))

    } catch (err) {
      console.error("Location error:", err);
    }
  };

  useEffect(() => {
    dispatch(PunchGetData(userDetails?.Id))

  }, [])

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
            Attendance
          </p>

          <h2 className="mt-1 text-lg font-bold text-gray-900">
            Daily Attendance
          </h2>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100">
          <Clock size={20} className="text-blue-600" />
        </div>
      </div>

      {/* Punch Details */}
      <div className="mt-6 grid grid-cols-2 gap-4">

        {/* Punch In */}
        <div className="rounded-xl border border-green-100 bg-green-50 p-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-green-100 p-2">
              <LogIn size={18} className="text-green-600" />
            </div>

            <p className="text-sm font-medium text-gray-600">
              Punch In
            </p>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-gray-900">
            {formatPunchTime(punchData?.check_in)}
          </h3>

          <p className="mt-1 text-xs text-green-600">
            {punchData?.check_in?.Valid ? "On Time" : "Not punched in yet"}
          </p>
        </div>

        {/* Punch Out */}
        <div className="rounded-xl border border-red-100 bg-red-50 p-4">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-red-100 p-2">
              <LogOut size={18} className="text-red-600" />
            </div>

            <p className="text-sm font-medium text-gray-600">
              Punch Out
            </p>
          </div>

          <h3 className="mt-4 text-2xl font-bold text-gray-900">
            {formatPunchTime(punchData?.check_out)}
          </h3>

          <p className="mt-1 text-xs text-red-600">
            {punchData?.check_out?.Valid
              ? "Completed"
              : punchData?.check_in?.Valid
                ? "Still in"
                : "Not punched out yet"}
          </p>
        </div>
      </div>



      {/* Button */}

      <button onClick={() => handlePunchIn()} className="mt-5 h-11 w-full rounded-xl bg-blue-600 text-sm font-semibold text-white transition hover:bg-blue-700">
        {loading
          ? "Processing..."
          : !attendance_id
            ? "Punch In"
            : "Punch Out"}

      </button>
    </div>
  );
}