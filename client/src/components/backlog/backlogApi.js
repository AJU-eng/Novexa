import api from "../../redux/services/axios";
import { messageFrom } from "../project/projectApi";

export const BACKLOG_STATUS = [
    "Pending",
    "In Progress",
    "In Review",
    "Completed",
    "On Hold",
];

export const fetchBacklogs = async () => {
    const { data } = await api.get("/readBacklog");
    return Array.isArray(data?.data) ? data.data : [];
};

export const createBacklog = async (backlog) => {
    const { data } = await api.post("/createBacklog", backlog);
    return data;
};

export const updateBacklog = async (backlog) => {
    const { data } = await api.post("/updateBacklog", backlog);
    return data;
};

export const deleteBacklog = async (id) => {
    const { data } = await api.post("/deleteBacklog", { id });
    return data;
};

// Files an item under a sprint, or takes it back to the unassigned pool when
// sprintId is blank. This is deliberately not updateBacklog: a move should not
// be able to change the item's title, status or project on the way.
export const moveBacklogToSprint = async (id, sprintId) => {
    const { data } = await api.post("/updateBacklogSprint", {
        id,
        sprint_id: sprintId || "",
    });

    return data?.data ?? null;
};

// The same move for a whole selection: the backlog view ticks tasks and sends
// them to a sprint in one action. Blank sprintId returns the selection to the
// unassigned pool. The server checks the whole batch and refuses it if any item
// belongs to another project than the target sprint.
export const moveBacklogsToSprint = async (ids, sprintId) => {
    const { data } = await api.post("/updateBacklogSprints", {
        ids,
        sprint_id: sprintId || "",
    });

    return data;
};

export const fetchWorkTypes = async () => {
    const { data } = await api.get("/readWorkType");
    return Array.isArray(data?.data) ? data.data : [];
};

export const createWorkType = async (name) => {
    const { data } = await api.post("/createWorkType", { name });
    return data;
};

export const updateWorkType = async (id, name) => {
    const { data } = await api.post("/updateWorkType", { id, name });
    return data;
};

export const deleteWorkType = async (id) => {
    const { data } = await api.post("/deleteWorkType", { id });
    return data;
};

// Counts everything referencing each work type, across both product_backlog and
// sprint. The client cannot work this out from a single table it has loaded.
export const fetchWorkTypeUsage = async () => {
    const { data } = await api.get("/readWorkTypeUsage");

    return data?.data && typeof data.data === "object" ? data.data : {};
};

export { messageFrom };

// Backlog rows point at a project, so the tab reuses the project list read.
export { fetchProjects } from "../project/projectApi";
