import api from "../../redux/services/axios";

export const PROJECT_STATUS = [
    "Planning",
    "Active",
    "On Hold",
    "Completed",
    "Cancelled",
];

export const PROJECT_PRIORITY = ["Low", "Medium", "High", "Critical"];

const messageFrom = (error, fallback) =>
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback;

export const fetchProjects = async () => {
    const { data } = await api.get("/readProject");
    return data?.data ?? [];
};

export const createProject = async (project) => {
    const { data } = await api.post("/createProject", project);
    return data;
};

export const updateProject = async (project) => {
    const { data } = await api.post("/updateProject", project);
    return data;
};

export const deleteProject = async (id) => {
    const { data } = await api.post("/deleteProject", { id });
    return data;
};

export const fetchClients = async () => {
    const { data } = await api.get("/readCustomers");
    return Array.isArray(data) ? data : [];
};

export const fetchEmployees = async () => {
    const { data } = await api.get("/fetchEmployees");
    return Array.isArray(data) ? data : [];
};

export const fetchProjectMembers = async (projectId) => {
    const { data } = await api.get(`/readProjectMembers/${projectId}`);
    return Array.isArray(data?.data) ? data.data : [];
};

export const addProjectMembers = async (projectId, employeeIds) => {
    const { data } = await api.post("/addProjectMembers", {
        project_id: projectId,
        employee_ids: employeeIds,
    });

    return data;
};

export const removeProjectMember = async (projectId, employeeId) => {
    const { data } = await api.post("/removeProjectMember", {
        project_id: projectId,
        employee_id: employeeId,
    });

    return data;
};

export { messageFrom };
