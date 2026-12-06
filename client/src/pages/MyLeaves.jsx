import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Leaf,
  Plus,
  Timer,
  TriangleAlert,
} from "lucide-react";
import ApplyLeaveModal from "../components/Leave/ApplyLeaveModal";
import { clearLeaveRequestError } from "../redux/slices/user/userSlice";
import {
  getLeaveTypes,
  getMyLeaves,
  requestLeave,
} from "../redux/slices/user/userThunk";
import { formatDayLabel } from "../utils/dayLabel";

const PAGE_SIZE = 10;

const STATUS_TABS = [
  { key: "", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
  { key: "CANCELLED", label: "Cancelled" },
];

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-700",
  APPROVED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-100 text-gray-700",
};

// The server answers a refused request with {"err": "a sentence"}, so the
// message is taken from there rather than from a status code.
const messageFrom = (error, fallback) =>
  error?.err || error?.error || error?.message || fallback;

const durationLabel = (leave) => {
  if (leave.is_half_day) return "Half day";

  const days = Number(leave.days) || 0;

  return `${days} ${days === 1 ? "day" : "days"}`;
};

export default function MyLeaves() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const leaves = useSelector((state) => state.user.myLeaves);
  const leaveTypes = useSelector((state) => state.user.leaveTypes);
  const loading = useSelector((state) => state.user.myLeavesLoading);
  const submitting = useSelector((state) => state.user.requestingLeave);
  const serverError = useSelector((state) => state.user.leaveRequestError);
  const listError = useSelector((state) => state.user.myLeavesError);

  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  // The dashboard's "Apply New" button sends the employee here with ?apply=1, so
  // the form opens on arrival. Read once on mount rather than in an effect, and
  // the flag is cleared when the form is closed.
  const [modalOpen, setModalOpen] = useState(
    () => searchParams.get("apply") === "1"
  );

  useEffect(() => {
    dispatch(getMyLeaves());
    dispatch(getLeaveTypes());
  }, [dispatch]);

  const rows = useMemo(
    () => (Array.isArray(leaves) ? leaves : []),
    [leaves]
  );

  const filtered = useMemo(
    () => (status ? rows.filter((l) => l.status === status) : rows),
    [rows, status]
  );

  const counts = useMemo(
    () => ({
      total: rows.length,
      pending: rows.filter((l) => l.status === "PENDING").length,
      approved: rows.filter((l) => l.status === "APPROVED").length,
      rejected: rows.filter((l) => l.status === "REJECTED").length,
      days: rows
        .filter((l) => l.status === "APPROVED")
        .reduce((sum, l) => sum + (Number(l.days) || 0), 0),
    }),
    [rows]
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));

  // Clamped while rendering rather than corrected in an effect: deciding a leave
  // can shorten the list under the reader, and this keeps the view off a page
  // that no longer exists without a second render pass.
  const current = Math.min(Math.max(page, 1), pageCount);
  const visible = filtered.slice(
    (current - 1) * PAGE_SIZE,
    current * PAGE_SIZE
  );

  const goTo = (next) => setPage(Math.min(Math.max(next, 1), pageCount));

  const closeModal = () => {
    setModalOpen(false);

    // Drops the server's sentence from the last attempt, so reopening the form
    // does not greet the employee with a stale complaint.
    dispatch(clearLeaveRequestError());

    if (searchParams.has("apply")) {
      searchParams.delete("apply");
      setSearchParams(searchParams, { replace: true });
    }
  };

  const apply = async (form) => {
    try {
      await dispatch(requestLeave(form)).unwrap();

      toast.success("Leave request sent to HR.");

      setModalOpen(false);
      setPage(1);
      dispatch(getMyLeaves());
    } catch (error) {
      toast.error(messageFrom(error, "Unable to apply for leave."));
    }
  };

  const stats = [
    {
      label: "Total requests",
      value: counts.total,
      icon: Leaf,
      bg: "bg-slate-50",
      color: "text-slate-700",
    },
    {
      label: "Pending",
      value: counts.pending,
      icon: Clock3,
      bg: "bg-amber-50",
      color: "text-amber-600",
    },
    {
      label: "Approved",
      value: counts.approved,
      icon: CheckCircle2,
      bg: "bg-green-50",
      color: "text-green-600",
    },
    {
      label: "Approved days",
      value: counts.days,
      icon: Timer,
      bg: "bg-blue-50",
      color: "text-blue-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800">My Leaves</h1>

          <p className="mt-1 text-sm text-slate-500">
            Apply for leave and follow every request you have made.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={17} />

          Apply for Leave
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.bg}`}
            >
              <stat.icon size={20} className={stat.color} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                {stat.label}
              </p>

              <p className="mt-0.5 text-2xl font-semibold text-slate-800">
                {loading ? "--" : stat.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = status === tab.key;

          const count =
            tab.key === ""
              ? counts.total
              : rows.filter((l) => l.status === tab.key).length;

          return (
            <button
              key={tab.key || "all"}
              onClick={() => {
                setStatus(tab.key);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {tab.label}

              <span className={active ? "ml-1.5 text-white/80" : "ml-1.5 text-slate-400"}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {listError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {messageFrom(listError, "Unable to load your leave.")}
        </p>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr className="text-left">
              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Leave type
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Dates
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Duration
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Status
              </th>

              <th className="px-4 py-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                Details
              </th>
            </tr>
          </thead>

          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-12 text-center text-sm text-slate-500"
                >
                  {loading
                    ? "Loading your leave..."
                    : status
                      ? `No ${status.toLowerCase()} leave requests.`
                      : "You have not applied for any leave yet."}
                </td>
              </tr>
            ) : (
              visible.map((leave) => (
                <tr
                  key={leave.id}
                  className="border-t border-slate-100 transition hover:bg-slate-50"
                >
                  <td className="px-4 py-3.5 text-sm font-medium text-slate-800">
                    {leave.leave_type}
                  </td>

                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {leave.from_date === leave.to_date
                      ? formatDayLabel(leave.from_date)
                      : `${formatDayLabel(leave.from_date)} - ${formatDayLabel(
                          leave.to_date
                        )}`}
                  </td>

                  <td className="px-4 py-3.5 text-sm text-slate-600">
                    {durationLabel(leave)}
                  </td>

                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        STATUS_STYLES[leave.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {leave.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-sm">
                    <p className="text-slate-600">
                      <span className="text-slate-400">Reason: </span>
                      {leave.reason || "--"}
                    </p>

                    {leave.status === "REJECTED" && (
                      <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-red-700">
                        <TriangleAlert
                          size={14}
                          className="mt-0.5 shrink-0"
                        />

                        <span>
                          <span className="font-medium">
                            Rejected
                            {leave.decided_by
                              ? ` by ${leave.decided_by}`
                              : ""}
                            :
                          </span>{" "}
                          {leave.rejection_reason ||
                            "No reason was given."}
                        </span>
                      </p>
                    )}

                    {leave.status === "APPROVED" && leave.decided_by && (
                      <p className="mt-1.5 text-xs text-slate-400">
                        Approved by {leave.decided_by}
                      </p>
                    )}

                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-400">
                      <CalendarDays size={12} />

                      Applied on {formatDayLabel(leave.created_at)}
                    </p>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium">
                {(current - 1) * PAGE_SIZE + 1}-
                {Math.min(current * PAGE_SIZE, filtered.length)}
              </span>{" "}
              of <span className="font-medium">{filtered.length}</span>
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => goTo(current - 1)}
                disabled={current === 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />

                Prev
              </button>

              <span className="text-sm text-slate-500">
                {current} / {pageCount}
              </span>

              <button
                onClick={() => goTo(current + 1)}
                disabled={current === pageCount}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next

                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      <ApplyLeaveModal
        open={modalOpen}
        onClose={closeModal}
        onSubmit={apply}
        leaveTypes={leaveTypes}
        submitting={submitting}
        error={messageFrom(serverError, "")}
      />
    </div>
  );
}
