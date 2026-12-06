
import { useState } from "react";
import {
    Search,
    SlidersHorizontal,
    X,
    ChevronDown,
} from "lucide-react";

export default function ClientFilter({ clients = [], onFilter }) {
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("");
    const [contractDue, setContractDue] = useState("");
    const [renewalDue, setRenewalDue] = useState("");

    const normalizeDate = (date) => {
        const value = new Date(date);
        value.setHours(0, 0, 0, 0);
        return value;
    };

    const today = () => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return date;
    };

    const isExpired = (date) => {
        return normalizeDate(date) < today();
    };

    const isToday = (date) => {
        return normalizeDate(date).getTime() === today().getTime();
    };

    const isWithinDays = (date, days) => {
        const target = normalizeDate(date);
        const current = today();

        const future = new Date(current);
        future.setDate(current.getDate() + days);

        return target >= current && target <= future;
    };

    const handleFilter = () => {
        const query = search.trim().toLowerCase();

        const filtered = clients.filter((client) => {
            // Search
            const matchesSearch =
                !query ||
                client.name?.toLowerCase().includes(query) ||
                client.institution?.toLowerCase().includes(query) ||
                client.email?.toLowerCase().includes(query) ||
                client.phone?.toLowerCase().includes(query);

            // Status
            const matchesStatus =
                !status ||
                client.status?.toLowerCase() ===
                    status.toLowerCase();

            // Contract
            let matchesContract = true;

            if (contractDue) {
                if (!client.contract_end_date) {
                    matchesContract = false;
                } else {
                    switch (contractDue) {
                        case "expired":
                            matchesContract = isExpired(
                                client.contract_end_date
                            );
                            break;

                        case "today":
                            matchesContract = isToday(
                                client.contract_end_date
                            );
                            break;

                        case "7":
                            matchesContract = isWithinDays(
                                client.contract_end_date,
                                7
                            );
                            break;

                        case "30":
                            matchesContract = isWithinDays(
                                client.contract_end_date,
                                30
                            );
                            break;

                        default:
                            break;
                    }
                }
            }

            // Renewal
            let matchesRenewal = true;

            if (renewalDue) {
                if (!client.renewal_date) {
                    matchesRenewal = false;
                } else {
                    switch (renewalDue) {
                        case "overdue":
                            matchesRenewal = isExpired(
                                client.renewal_date
                            );
                            break;

                        case "today":
                            matchesRenewal = isToday(
                                client.renewal_date
                            );
                            break;

                        case "7":
                            matchesRenewal = isWithinDays(
                                client.renewal_date,
                                7
                            );
                            break;

                        case "30":
                            matchesRenewal = isWithinDays(
                                client.renewal_date,
                                30
                            );
                            break;

                        default:
                            break;
                    }
                }
            }

            return (
                matchesSearch &&
                matchesStatus &&
                matchesContract &&
                matchesRenewal
            );
        });

        onFilter(filtered);
    };

    const clearFilters = () => {
        setSearch("");
        setStatus("");
        setContractDue("");
        setRenewalDue("");

        onFilter(clients);
    };

    const hasFilters =
        search || status || contractDue || renewalDue;

    return (
        <div className="flex items-center gap-2 rounded-lg mt-10 border border-gray-200 bg-white p-5">

            {/* Search */}
            <div className="relative min-w-0 flex-1">
                <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            handleFilter();
                        }
                    }}
                    placeholder="Search clients..."
                    className="h-9 w-full rounded-md border border-gray-200 bg-gray-50 pl-9 pr-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-gray-300 focus:bg-white"
                />
            </div>

            {/* Status */}
            <div className="relative w-36">
                <select
                    value={status}
                    onChange={(e) => {
                        setStatus(e.target.value);
                    }}
                    className="h-9 w-full appearance-none rounded-md border border-gray-200 bg-gray-50 px-3 pr-8 text-sm text-gray-600 outline-none focus:border-gray-300"
                >
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="Suspended">Suspended</option>
                </select>

                <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
            </div>

            {/* Contract */}
            <div className="relative w-40">
                <select
                    value={contractDue}
                    onChange={(e) => {
                        setContractDue(e.target.value);
                    }}
                    className="h-9 w-full appearance-none rounded-md border border-gray-200 bg-gray-50 px-3 pr-8 text-sm text-gray-600 outline-none focus:border-gray-300"
                >
                    <option value="">Contract Due</option>
                    <option value="expired">Expired</option>
                    <option value="today">Due Today</option>
                    <option value="7">Next 7 Days</option>
                    <option value="30">Next 30 Days</option>
                </select>

                <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
            </div>

            {/* Renewal */}
            <div className="relative w-40">
                <select
                    value={renewalDue}
                    onChange={(e) => {
                        setRenewalDue(e.target.value);
                    }}
                    className="h-9 w-full appearance-none rounded-md border border-gray-200 bg-gray-50 px-3 pr-8 text-sm text-gray-600 outline-none focus:border-gray-300"
                >
                    <option value="">Renewals Due</option>
                    <option value="overdue">Overdue</option>
                    <option value="today">Due Today</option>
                    <option value="7">Next 7 Days</option>
                    <option value="30">Next 30 Days</option>
                </select>

                <ChevronDown
                    size={14}
                    className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
            </div>

            {/* Apply */}
            <button
                onClick={handleFilter}
                className="flex h-9 items-center gap-1.5 rounded-md bg-gray-900 px-3 text-sm font-medium text-white transition hover:bg-gray-800"
            >
                <SlidersHorizontal size={14} />
                Filter
            </button>

            {/* Clear */}
            {hasFilters && (
                <button
                    onClick={clearFilters}
                    title="Clear filters"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-gray-200 text-gray-500 transition hover:border-gray-300 hover:bg-gray-50 hover:text-gray-900"
                >
                    <X size={15} />
                </button>
            )}
        </div>
    );
}

