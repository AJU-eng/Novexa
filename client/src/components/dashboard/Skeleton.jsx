// components/dashboard/DashboardSkeleton.jsx

function Skeleton({ className }) {
  return (
    <div className={`animate-pulse bg-gray-200 rounded-xl ${className}`}></div>
  );
}

export default function DashboardSkeleton() {
  return (
    <>
      {/* Greeting */}
      <Skeleton className="h-28 w-full" />

      {/* Top Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-5">
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>

      {/* Middle Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-5">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>

      {/* Announcement */}
      <div className="mt-5">
        <Skeleton className="h-72 w-full" />
      </div>
    </>
  );
}