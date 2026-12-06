import { CalendarDays } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getPendingLeaves } from "../../redux/slices/user/userThunk";
import { formatDayLabel } from "../../utils/dayLabel";

export default function PendingLeaves() {
  const pending_leaves = useSelector((state) => state.user.pending_leaves);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getPendingLeaves());
  }, [dispatch]);

  // The list comes back as null while it is being fetched, so it is normalised
  // to an array once and everything below can treat it as one.
  const rows = Array.isArray(pending_leaves) ? pending_leaves : [];

  return (
    <div>
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays size={17} className="text-blue-600" />

          <h2 className="text-lg font-semibold text-slate-900">
            Pending Leaves
          </h2>
        </div>

        <button
          onClick={() => navigate("/my-leaves?apply=1")}
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Apply New
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Header */}
        <div className="grid grid-cols-12 bg-slate-50 px-4 py-3">
          <div className="col-span-5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Leave Type
            </p>
          </div>

          <div className="col-span-4">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Dates
            </p>
          </div>

          <div className="col-span-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Status
            </p>
          </div>
        </div>

        {/* Rows */}
        {rows.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-slate-500">
            You have no leave waiting for approval.
          </p>
        ) : (
          rows.map((leave, index) => (
            <div
              // The pending endpoint does not return a leave id, so the row is
              // identified by its own content rather than by an undefined key.
              key={`${leave.from_date}-${leave.leave_type}-${index}`}
              className={`grid grid-cols-12 items-center px-4 py-3 hover:bg-slate-50 ${
                index !== rows.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <div className="col-span-5">
                <h4 className="text-sm font-medium text-slate-800">
                  {leave.leave_type}
                </h4>
              </div>

              <div className="col-span-4">
                <p className="text-sm text-slate-500">
                  {leave.from_date === leave.to_date
                    ? formatDayLabel(leave.from_date)
                    : `${formatDayLabel(leave.from_date)} - ${formatDayLabel(
                        leave.to_date
                      )}`}
                </p>
              </div>

              <div className="col-span-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
                  {leave.status}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
