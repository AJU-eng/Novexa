import SupportChat from "../components/support/SupportChat";
import SupportHeader from "../components/support/SupportHeader";
import {
    SUPPORT_AGENTS,
    SUPPORT_CONVERSATIONS,
} from "../components/support/supportFixtures";

export default function Support() {
    const unread = SUPPORT_CONVERSATIONS.reduce(
        (total, conversation) => total + (conversation.unread || 0),
        0,
    );

    return (
        <div className="space-y-6">
            <SupportHeader unread={unread} />

            <SupportChat
                conversations={SUPPORT_CONVERSATIONS}
                agents={SUPPORT_AGENTS}
            />
        </div>
    );
}
