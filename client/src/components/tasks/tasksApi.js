import api from "../../redux/services/axios";

// The board is made of the same data the backlog and sprint views already read:
// a sprint holds backlog items, and those items are what a card shows. So the
// reads are re-exported from the modules that own them rather than repeated
// here, which keeps one definition of each request.
export {
    BACKLOG_STATUS,
    fetchBacklogs,
    fetchProjects,
    fetchWorkTypes,
    messageFrom,
} from "../backlog/backlogApi";

// The sprints one employee is involved in: their sprint teams, plus the sprints
// of the projects they are on the team of. This is what the board reads, because
// the tab is for engineers and the list has to be the viewer's own work. The
// filtering happens on the server, since the client cannot know a sprint's teams
// without asking for them one sprint at a time.
export const fetchSprintsForEmployee = async (employeeId) => {
    if (!employeeId) return [];

    const { data } = await api.get(`/readSprintsForEmployee/${employeeId}`);

    return Array.isArray(data?.data) ? data.data : [];
};

// Dragging a card to another column. Deliberately not updateBacklog: a move
// should not be able to change the task's title, project, work type or sprint on
// the way, only the column it sits in.
//
// Returns the task as the server now has it, so the board can patch the card in
// place instead of refetching the whole board after every drag.
export const updateBacklogStatus = async (id, status) => {
    const { data } = await api.post("/updateBacklogStatus", {
        id,
        status,
    });

    return data?.data ?? null;
};
