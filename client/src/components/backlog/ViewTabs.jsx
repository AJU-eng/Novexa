export default function ViewTabs({ view, onChange }) {
    const tabs = [
        { key: "backlog", label: "Backlog Items" },
        { key: "workTypes", label: "Work Types" },
    ];

    return (
        <div
            role="tablist"
            className="mt-5 inline-flex rounded-xl border border-gray-200 bg-white p-1 shadow-sm"
        >
            {tabs.map((tab) => {
                const isActive = view === tab.key;

                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.key)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                            isActive
                                ? "bg-blue-600 text-white shadow-sm"
                                : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
}
