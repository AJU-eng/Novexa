// A tab bar that switches content within one page.
//
// This is the segmented control that client/src/components/backlog/ViewTabs.jsx
// already established, lifted so the tab list can be passed in rather than
// hardcoded. That component still exists for the backlog screen, which has its
// own pair of tabs; this one is for anywhere else that needs them.
//
// The parent owns which tab is active and renders the body itself, so a tab
// click never changes the route and the page keeps one scroll position.

/**
 * @param {object} props
 * @param {{key: string, label: string, icon?: React.ComponentType, count?: number}[]} props.tabs
 * @param {string} props.value          the active tab's key
 * @param {(key: string) => void} props.onChange
 */
export default function Tabs({ tabs = [], value, onChange }) {
    if (tabs.length === 0) {
        return null;
    }

    return (
        <div
            role="tablist"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
        >
            {tabs.map((tab) => {
                const isActive = tab.key === value;
                const Icon = tab.icon;

                return (
                    <button
                        key={tab.key}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.key)}
                        className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                            isActive
                                ? "bg-blue-600 text-white shadow-sm"
                                : "text-slate-600 hover:bg-slate-50"
                        }`}
                    >
                        {Icon && <Icon size={15} />}

                        {tab.label}

                        {tab.count !== undefined && (
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                    isActive
                                        ? "bg-white/20 text-white"
                                        : "bg-slate-100 text-slate-500"
                                }`}
                            >
                                {tab.count}
                            </span>
                        )}
                    </button>
                );
            })}
        </div>
    );
}
