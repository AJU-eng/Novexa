import { ListTodo, Plus } from "lucide-react";

export default function Header({ onAddBacklog }) {
    return (
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <ListTodo size={22} />
                </div>

                <div>
                    <h1 className="text-xl font-semibold text-slate-900">
                        Product Backlog
                    </h1>

                    <p className="text-sm text-slate-500">
                        Queue, categorise and track work waiting to be planned.
                    </p>
                </div>
            </div>

            <button
                type="button"
                onClick={onAddBacklog}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 sm:self-auto"
            >
                <Plus size={18} />
                Add Backlog Item
            </button>
        </div>
    );
}
