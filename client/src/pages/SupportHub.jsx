import { useEffect, useMemo, useState } from "react";
import { MessagesSquare, Timer } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import Tabs from "../components/common/Tabs";
import SlaMonitoring from "./SlaMonitoring";
import SupportChat from "../components/support/SupportChat";
import SupportHeader from "../components/support/SupportHeader";
import { getSupportChat } from "../redux/slices/support/supportThunk";

// The support section, as a single destination with two views over the same
// desk: the live conversation queue, and the service levels it is being held to.
// They were separate sidebar entries before, which split one job across two
// links and made either look like a separate feature.
const TABS = [
    { key: "chat", label: "Chat", icon: MessagesSquare },
    { key: "sla", label: "SLA Monitoring", icon: Timer },
];

export default function SupportHub() {
    const dispatch = useDispatch();

    const conversations = useSelector((state) => state.support.conversations);
    const loading = useSelector((state) => state.support.chatLoading);
    const error = useSelector((state) => state.support.error);

    // Read once on mount rather than in an effect, so ?tab=sla is honoured on
    // arrival without a second render.
    const [tab, setTab] = useState(
        () =>
            new URLSearchParams(window.location.search).get("tab") === "sla"
                ? "sla"
                : "chat",
    );

    useEffect(() => {
        dispatch(getSupportChat());
    }, [dispatch]);

    const unread = conversations.reduce(
        (total, conversation) => total + (conversation.unread || 0),
        0,
    );

    const open = conversations.filter(
        (conversation) => conversation.status !== "RESOLVED",
    ).length;

    // The chat tab carries the badge, so the count has to be computed here where
    // the tab list is built.
    const tabs = useMemo(
        () =>
            TABS.map((item) =>
                item.key === "chat" && unread > 0
                    ? { ...item, count: unread }
                    : item,
            ),
        [unread],
    );

    return (
        <div className="space-y-6">
            <SupportHeader unread={unread} open={open} />

            <Tabs tabs={tabs} value={tab} onChange={setTab} />

            {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {tab === "chat" ? (
                loading && conversations.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                        <p className="text-sm text-slate-500">
                            Loading the queue...
                        </p>
                    </div>
                ) : (
                    <SupportChat />
                )
            ) : (
                <SlaMonitoring />
            )}
        </div>
    );
}
