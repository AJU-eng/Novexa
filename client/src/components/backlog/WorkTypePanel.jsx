import { useState } from "react";
import {
    Check,
    Loader2,
    Pencil,
    Plus,
    Tag,
    Trash2,
    TriangleAlert,
    X,
} from "lucide-react";

const NAME_LIMIT = 50; // work_type.name is VARCHAR(50)

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function WorkTypePanel({
    workTypes = [],
    usage = {},
    loading = false,
    busyId = "",
    error = "",
    onCreate,
    onUpdate,
    onDelete,
}) {
    const [newName, setNewName] = useState("");
    const [editingId, setEditingId] = useState("");
    const [editName, setEditName] = useState("");
    const [confirmId, setConfirmId] = useState("");
    const [formError, setFormError] = useState("");

    // product_backlog.work_type and sprint.work_type have no ON DELETE, so a
    // work type that is still referenced cannot be removed. The counts come
    // from the server, which can see both tables, and keep the guard visible
    // before the request is made.
    const counts = usage || {};

    const handleCreate = async () => {
        const name = newName.trim();

        if (!name) {
            setFormError("Work type name is required.");

            return;
        }

        if (name.length > NAME_LIMIT) {
            setFormError(`Name cannot exceed ${NAME_LIMIT} characters.`);

            return;
        }

        setFormError("");

        const created = await onCreate?.(name);

        if (created) setNewName("");
    };

    const startEditing = (workType) => {
        setEditingId(workType.id);
        setEditName(workType.name || "");
        setConfirmId("");
        setFormError("");
    };

    const cancelEditing = () => {
        setEditingId("");
        setEditName("");
    };

    const handleSave = async (id) => {
        const name = editName.trim();

        if (!name) {
            setFormError("Work type name is required.");

            return;
        }

        if (name.length > NAME_LIMIT) {
            setFormError(`Name cannot exceed ${NAME_LIMIT} characters.`);

            return;
        }

        setFormError("");

        const updated = await onUpdate?.(id, name);

        if (updated) cancelEditing();
    };

    const handleDelete = async (id) => {
        const deleted = await onDelete?.(id);

        if (deleted) setConfirmId("");
    };

    return (
        <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            {/* Header */}
            <div className="flex flex-col gap-3 border-b border-gray-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
                        <Tag size={17} className="text-blue-600" />
                        Work Types
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Categories used to classify backlog items, e.g.
                        Frontend, API, Design.
                    </p>
                </div>

                <span className="text-sm text-slate-500">
                    {workTypes.length} type{workTypes.length === 1 ? "" : "s"}
                </span>
            </div>

            {/* Add */}
            <div className="border-b border-gray-100 px-5 py-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                    <input
                        type="text"
                        value={newName}
                        maxLength={NAME_LIMIT}
                        onChange={(event) => setNewName(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                event.preventDefault();
                                handleCreate();
                            }
                        }}
                        placeholder="Add a new work type..."
                        className={inputClass}
                    />

                    <button
                        type="button"
                        onClick={handleCreate}
                        disabled={Boolean(busyId)}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {busyId === "new" ? (
                            <Loader2 size={17} className="animate-spin" />
                        ) : (
                            <Plus size={18} />
                        )}
                        {busyId === "new" ? "Adding..." : "Add"}
                    </button>
                </div>

                {formError && (
                    <p className="mt-2 text-sm text-red-600">{formError}</p>
                )}

                {error && (
                    <p className="mt-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </p>
                )}
            </div>

            {/* List */}
            {loading ? (
                <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-slate-500">
                    <Loader2 size={18} className="animate-spin text-blue-500" />
                    Loading work types...
                </div>
            ) : workTypes.length === 0 ? (
                <div className="px-5 py-16 text-center">
                    <Tag size={28} className="mx-auto text-slate-300" />

                    <p className="mt-3 text-sm text-slate-600">
                        No work types yet.
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        Every backlog item needs a work type. Add the first one
                        above.
                    </p>
                </div>
            ) : (
                <ul className="divide-y divide-gray-100">
                    {workTypes.map((workType) => {
                        const count = counts[workType.id] || 0;
                        const isEditing = editingId === workType.id;
                        const isConfirming = confirmId === workType.id;
                        const isBusy = busyId === workType.id;

                        return (
                            <li
                                key={workType.id}
                                className="flex flex-col gap-3 px-5 py-3.5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                            >
                                {isEditing ? (
                                    <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
                                        <input
                                            type="text"
                                            value={editName}
                                            maxLength={NAME_LIMIT}
                                            autoFocus
                                            onChange={(event) =>
                                                setEditName(event.target.value)
                                            }
                                            onKeyDown={(event) => {
                                                if (event.key === "Enter") {
                                                    event.preventDefault();
                                                    handleSave(workType.id);
                                                }

                                                if (event.key === "Escape") {
                                                    cancelEditing();
                                                }
                                            }}
                                            className={inputClass}
                                        />

                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleSave(workType.id)
                                                }
                                                disabled={isBusy}
                                                title="Save"
                                                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
                                            >
                                                {isBusy ? (
                                                    <Loader2
                                                        size={14}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Check size={14} />
                                                )}
                                                Save
                                            </button>

                                            <button
                                                type="button"
                                                onClick={cancelEditing}
                                                disabled={isBusy}
                                                title="Cancel"
                                                className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                                                <Tag size={16} />
                                            </span>

                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-medium text-slate-900">
                                                    {workType.name}
                                                </p>

                                                <p className="text-xs text-slate-400">
                                                    {workType.id}
                                                </p>
                                            </div>

                                            {count > 0 ? (
                                                <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                                                    {count} item
                                                    {count === 1 ? "" : "s"}
                                                </span>
                                            ) : (
                                                <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">
                                                    Unused
                                                </span>
                                            )}
                                        </div>

                                        {isConfirming ? (
                                            <div className="flex shrink-0 items-center gap-2">
                                                <p className="text-xs text-slate-500">
                                                    Delete this type?
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleDelete(
                                                            workType.id,
                                                        )
                                                    }
                                                    disabled={isBusy}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-red-700 disabled:opacity-60"
                                                >
                                                    {isBusy ? (
                                                        <Loader2
                                                            size={14}
                                                            className="animate-spin"
                                                        />
                                                    ) : (
                                                        <Trash2 size={14} />
                                                    )}
                                                    Yes, delete
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmId("")
                                                    }
                                                    disabled={isBusy}
                                                    className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-60"
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex shrink-0 gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        startEditing(workType)
                                                    }
                                                    disabled={Boolean(busyId)}
                                                    title="Rename"
                                                    className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    <Pencil size={14} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setConfirmId(
                                                            workType.id,
                                                        )
                                                    }
                                                    disabled={
                                                        Boolean(busyId) ||
                                                        count > 0
                                                    }
                                                    title={
                                                        count > 0
                                                            ? "This work type is used by backlog items and cannot be deleted."
                                                            : "Delete"
                                                    }
                                                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-300"
                                                >
                                                    {count > 0 ? (
                                                        <TriangleAlert
                                                            size={14}
                                                        />
                                                    ) : (
                                                        <Trash2 size={14} />
                                                    )}
                                                </button>
                                            </div>
                                        )}
                                    </>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
