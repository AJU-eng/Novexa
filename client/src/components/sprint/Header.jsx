import { Plus, Rocket } from "lucide-react";

export default function Header({ onAddSprint }) {
    return (
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
                <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
                    <Rocket size={24} className="text-blue-600" />
                    Sprints
                </h1>

                <p className="mt-1.5 text-sm text-gray-500">
                    Time boxes for the work in each project. Sprint numbers are
                    assigned per project and run 1, 2, 3.
                </p>
            </div>

            <button
                type="button"
                onClick={onAddSprint}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
                <Plus size={18} />
                Add Sprint
            </button>
        </div>
    );
}
