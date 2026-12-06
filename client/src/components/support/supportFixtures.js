// Placeholder content for the SLA and Support screens.
//
// These screens were built UI-first, so there is no support or SLA API to read
// from yet. Everything the components render is passed in as props and each one
// handles an empty list, so deleting this file and passing real API data is the
// only change needed once the endpoints land.
//
// Do not spread this shape across other components.

export const SLA_PERIODS = ["This month", "Last month", "This quarter"];

export const SLA_STATS = [
    {
        label: "COMPLIANCE",
        value: "96.4%",
        hint: "Weighted across all commitments",
        tone: "good",
        trend: 1.2,
    },
    {
        label: "AVG FIRST RESPONSE",
        value: "11m",
        hint: "Target under 15 minutes",
        tone: "good",
        trend: -18,
    },
    {
        label: "AVG RESOLUTION",
        value: "6.2h",
        hint: "Target under 8 hours",
        tone: "good",
        trend: -9,
    },
    {
        label: "BREACHES",
        value: "2",
        hint: "Both on low priority items",
        tone: "bad",
        trend: 100,
    },
];

export const SLA_SUMMARY = {
    compliance: 96.4,
    breaches: 2,
    inSla: 47,
    total: 49,
};

export const SLA_TARGETS = [
    {
        label: "Critical first response",
        note: "Severity 1 incidents",
        target: "15 min",
        actual: "9 min",
        status: "Met",
    },
    {
        label: "High first response",
        note: "Severity 2 incidents",
        target: "1 hour",
        actual: "43 min",
        status: "Met",
    },
    {
        label: "Normal first response",
        note: "Severity 3 requests",
        target: "4 hours",
        actual: "5h 20m",
        status: "At risk",
    },
    {
        label: "Resolution within 24h",
        note: "All severities",
        target: "95%",
        actual: "91%",
        status: "At risk",
    },
    {
        label: "Platform availability",
        note: "Measured monthly",
        target: "99.5%",
        actual: "99.94%",
        status: "Met",
    },
    {
        label: "Scheduled maintenance",
        note: "Notice given in advance",
        target: "7 days",
        actual: "14 days",
        status: "Met",
    },
];

export const SLA_ATTENTION = [
    {
        id: "sla-att-1",
        title: "Normal first response breached on TKT-4471",
        dueLabel: "Response was due 2h ago",
        timeLeft: "Overdue",
        breached: true,
    },
    {
        id: "sla-att-2",
        title: "Resolution clock on TKT-4488 expires soon",
        dueLabel: "Due today at 18:00",
        timeLeft: "3h left",
        breached: false,
    },
    {
        id: "sla-att-3",
        title: "Availability dipped under target last week",
        dueLabel: "99.1% against a 99.5% goal",
        timeLeft: "Review",
        breached: false,
    },
];

export const SLA_UPTIME = [
    { label: "W1", value: 99.98 },
    { label: "W2", value: 100 },
    { label: "W3", value: 99.94 },
    { label: "W4", value: 99.1 },
    { label: "W5", value: 99.72 },
    { label: "W6", value: 99.99 },
    { label: "W7", value: 100 },
    { label: "W8", value: 99.86 },
];

export const SUPPORT_AGENTS = [
    {
        id: "agent-1",
        name: "Naveen Iyer",
        role: "Support Engineer",
        online: true,
    },
    {
        id: "agent-2",
        name: "Fatima Rahman",
        role: "Support Engineer",
        online: true,
    },
    {
        id: "agent-3",
        name: "Arjun Menon",
        role: "Technical Account Manager",
        online: false,
    },
];

export const SUPPORT_CONVERSATIONS = [
    {
        id: "conv-1",
        ticketNo: "TKT-4488",
        subject: "Payroll export fails for March",
        agentId: "agent-1",
        status: "Awaiting you",
        unread: 2,
        lastMessageAt: "10:42",
        preview: "Could you confirm the date range you tried to export?",
        messages: [
            {
                id: "m-1",
                from: "client",
                day: "Yesterday",
                sentAt: "16:05",
                body: "Hi, our payroll export has been failing since this morning. We get a blank file every time.",
                read: true,
            },
            {
                id: "m-2",
                from: "agent",
                day: "Yesterday",
                sentAt: "16:18",
                body: "Thanks for reporting this. I can see failed export jobs on your account and I am looking into them now.",
                read: true,
            },
            {
                id: "m-3",
                from: "client",
                day: "Today",
                sentAt: "09:58",
                body: "Any update? We need this for the payroll run today.",
                read: true,
            },
            {
                id: "m-4",
                from: "agent",
                day: "Today",
                sentAt: "10:42",
                body: "I found the cause: the March period had a pending approval blocking the export. I have released it. Could you confirm the date range you tried to export?",
                read: false,
            },
        ],
    },
    {
        id: "conv-2",
        ticketNo: "TKT-4471",
        subject: "SSO login loop for new users",
        agentId: "agent-2",
        status: "Open",
        unread: 0,
        lastMessageAt: "Yesterday",
        preview: "New accounts are redirected back to the login screen.",
        messages: [
            {
                id: "m-5",
                from: "client",
                day: "Yesterday",
                sentAt: "11:24",
                body: "New accounts are redirected back to the login screen after they authenticate. Existing users are fine.",
                read: true,
            },
            {
                id: "m-6",
                from: "agent",
                day: "Yesterday",
                sentAt: "12:02",
                body: "Understood. I have raised this with our identity team and will update you once I have a fix or workaround.",
                read: true,
            },
        ],
    },
    {
        id: "conv-3",
        ticketNo: "TKT-4402",
        subject: "Adding team members to the workspace",
        agentId: "agent-3",
        status: "Resolved",
        unread: 0,
        lastMessageAt: "12 Mar",
        preview: "Glad that worked, closing this one out.",
        messages: [
            {
                id: "m-7",
                from: "client",
                day: "12 Mar",
                sentAt: "15:30",
                body: "How do I add more people to our workspace?",
                read: true,
            },
            {
                id: "m-8",
                from: "agent",
                day: "12 Mar",
                sentAt: "16:02",
                body: "You can invite them from Settings, then Team, then Invite members. They will get an email with a join link.",
                read: true,
            },
            {
                id: "m-9",
                from: "client",
                day: "12 Mar",
                sentAt: "16:20",
                body: "That worked, thank you.",
                read: true,
            },
            {
                id: "m-10",
                from: "agent",
                day: "12 Mar",
                sentAt: "16:31",
                body: "Glad that worked, closing this one out.",
                read: true,
            },
        ],
    },
];
