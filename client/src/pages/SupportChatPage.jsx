// Standalone page for the Support role's Chat tab.
// Fetches the queue from the API and renders the shared SupportChat component.

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getSupportChat } from "../redux/slices/support/supportThunk";
import SupportChat from "../components/support/SupportChat";
import SupportHeader from "../components/support/SupportHeader";

export default function SupportChatPage() {
    const dispatch = useDispatch();

    const conversations = useSelector((state) => state.support.conversations);
    const loading = useSelector((state) => state.support.chatLoading);
    const error = useSelector((state) => state.support.error);

    const unread = conversations.reduce(
        (total, c) => total + (c.unread || 0),
        0,
    );

    const open = conversations.filter(
        (c) => c.status !== "RESOLVED",
    ).length;

    useEffect(() => {
        dispatch(getSupportChat());
    }, [dispatch]);

    return (
        <div className="space-y-6">
            <SupportHeader unread={unread} open={open} />

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {loading && conversations.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                    <div className="mx-auto h-7 w-7 animate-spin rounded-full border-[3px] border-slate-200 border-t-slate-700" />
                    <p className="mt-3 text-sm text-slate-500">
                        Loading the queue…
                    </p>
                </div>
            ) : (
                <SupportChat />
            )}
        </div>
    );
}
