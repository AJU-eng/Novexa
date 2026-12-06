import api from "../../redux/services/axios";
import { messageFrom } from "../project/projectApi";

export { messageFrom };

// Kept in step with services.SprintStatuses and services.SprintPriorities on
// the server, which is the only thing enforcing the allowed values because the
// sprint table has no CHECK constraints on those columns.
export const SPRINT_STATUS = ["Planned", "Active", "Completed"];

export const SPRINT_PRIORITY = ["Low", "Medium", "High"];

export const fetchSprints = async () => {
    const { data } = await api.get("/readSprint");
    return Array.isArray(data?.data) ? data.data : [];
};

export const createSprint = async (sprint) => {
    const { data } = await api.post("/createSprint", sprint);
    return data;
};

export const updateSprint = async (sprint) => {
    const { data } = await api.post("/updateSprint", sprint);
    return data;
};

export const deleteSprint = async (id) => {
    const { data } = await api.post("/deleteSprint", { id });
    return data;
};

// Lets the form preview the number the server is going to assign. This is only
// a preview: create ignores any number the client sends and recomputes it, so
// the preview can go stale if someone else adds a sprint to the same project
// while the form is open. The save is what actually decides the number.
export const fetchNextSprintNumber = async (projectId) => {
    if (!projectId) return null;

    const { data } = await api.get(`/readNextSprintNumber/${projectId}`);

    return data?.sprint_number ?? null;
};

// How many backlog items are waiting unassigned for this project. A new sprint
// claims all of them, so the form shows it before anything is saved rather than
// the sprint quietly swallowing queued work.
export const fetchUnclaimedBacklog = async (projectId) => {
    if (!projectId) return 0;

    const { data } = await api.get(`/readUnclaimedBacklog/${projectId}`);

    return Number(data?.data) || 0;
};

// What a sprint is made of. A sprint holds tasks of every work type, so the
// detail view reads the mix rather than trusting the sprint's focus label.
export const fetchSprintWorkTypes = async (sprintId) => {
    if (!sprintId) return [];

    const { data } = await api.get(`/readSprintWorkTypes/${sprintId}`);

    return Array.isArray(data?.data) ? data.data : [];
};

// A sprint's team. The people on a sprint have to already be on its project, so
// the panel reads the project team separately and offers that as the only pool
// of candidates rather than every employee in the company.
export const fetchSprintMembers = async (sprintId) => {
    if (!sprintId) return [];

    const { data } = await api.get(`/readSprintMembers/${sprintId}`);

    return Array.isArray(data?.data) ? data.data : [];
};

export const addSprintMembers = async (sprintId, employeeIds) => {
    const { data } = await api.post("/addSprintMembers", {
        sprint_id: sprintId,
        employee_ids: employeeIds,
    });

    return data;
};

export const removeSprintMember = async (sprintId, employeeId) => {
    const { data } = await api.post("/removeSprintMember", {
        sprint_id: sprintId,
        employee_id: employeeId,
    });

    return data;
};

export { fetchProjects, fetchWorkTypes } from "../backlog/backlogApi";
