const announcements = [
  {
    id: 1,
    tag: "COMPANY UPDATE",
    title: "Annual Townhall Meeting Scheduled for Friday",
    description:
      "Join us in the main auditorium or via the calendar invite for our yearly strategy review and celebration of our Q3 achievements.",
    time: "2 hours ago",
    badgeColor: "bg-blue-100 text-blue-700",
  },
  {
    id: 2,
    tag: "IT NOTICE",
    title: "Scheduled Server Maintenance This Weekend",
    description:
      "All HR portals will be temporarily offline this Sunday from 2 AM to 6 AM for essential security updates.",
    time: "Yesterday",
    badgeColor: "bg-gray-100 text-gray-700",
  },
];

export default function Announcement() {
  return (
    <section className="mt-5">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">
        Announcements
      </h2>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {announcements.map((item, index) => (
          <div
            key={item.id}
            className={`flex justify-between gap-5 px-5 py-4 ${
              index !== announcements.length - 1
                ? "border-b border-gray-100"
                : ""
            }`}
          >
            <div className="flex flex-1">
              <div className="mr-4 w-1 rounded-full bg-blue-500"></div>

              <div className="flex-1">
                <span
                  className={`inline-block rounded-md px-2.5 py-1 text-[10px] font-semibold tracking-wide ${item.badgeColor}`}
                >
                  {item.tag}
                </span>

                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="min-w-fit">
              <p className="text-xs text-gray-400">
                {item.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}