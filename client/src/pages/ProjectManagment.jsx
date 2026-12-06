import { useEffect, useState } from "react";
import { toast } from "react-toastify";

import Header from "../components/project/Header";
import StatsCards from "../components/project/StatsCards";
import FilterBar from "../components/project/FilterBar";
import ProjectTable from "../components/project/Table";
import AddProject from "../components/project/AddProjectModal";
import DeleteProjectModal from "../components/project/DeleteProjectModal";
import ManageTeamModal from "../components/project/ManageTeamModal";

import {
    addProjectMembers,
    createProject,
    deleteProject,
    fetchClients,
    fetchEmployees,
    fetchProjectMembers,
    fetchProjects,
    messageFrom,
    removeProjectMember,
    updateProject,
} from "../components/project/projectApi";

export default function ProjectManagment() {
    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [visibleProjects, setVisibleProjects] = useState([]);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState("");

    const [deleting, setDeleting] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const [teamProject, setTeamProject] = useState(null);
    const [teamMembers, setTeamMembers] = useState([]);
    const [teamLoading, setTeamLoading] = useState(false);
    const [teamBusyId, setTeamBusyId] = useState("");
    const [teamError, setTeamError] = useState("");

    const loadProjects = async () => {
        try {
            const data = await fetchProjects();

            setProjects(data);
            setLoadError("");
        } catch (error) {
            setProjects([]);
            setLoadError(messageFrom(error, "Unable to load projects."));
        }
    };

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const data = await fetchProjects();

                if (cancelled) return;

                setProjects(data);
                setLoadError("");
            } catch (error) {
                if (cancelled) return;

                setProjects([]);
                setLoadError(messageFrom(error, "Unable to load projects."));
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() => {
        fetchClients()
            .then(setClients)
            .catch((error) =>
                toast.error(messageFrom(error, "Unable to load clients.")),
            );

        fetchEmployees()
            .then(setEmployees)
            .catch((error) =>
                toast.error(messageFrom(error, "Unable to load employees.")),
            );
    }, []);

    const openAddModal = () => {
        setEditing(null);
        setSaveError("");
        setFormOpen(true);
    };

    const openEditModal = (project) => {
        setEditing(project);
        setSaveError("");
        setFormOpen(true);
    };

    const closeForm = () => {
        if (saving) return;

        setFormOpen(false);
        setEditing(null);
        setSaveError("");
    };

    const handleSubmit = async (values) => {
        setSaving(true);
        setSaveError("");

        try {
            const isEdit = Boolean(editing);

            const response = isEdit
                ? await updateProject(values)
                : await createProject(values);

            await loadProjects();

            setFormOpen(false);
            setEditing(null);

            toast.success(
                response?.message ||
                    (isEdit
                        ? "Project updated successfully"
                        : "Project created successfully"),
            );
        } catch (error) {
            setSaveError(messageFrom(error, "Unable to save project."));
            toast.error(messageFrom(error, "Unable to save project."));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (project) => {
        setDeletingBusy(true);

        try {
            const response = await deleteProject(project.id);

            await loadProjects();

            setDeleting(null);

            toast.success(
                response?.message || "Project deleted successfully",
            );
        } catch (error) {
            toast.error(messageFrom(error, "Unable to delete project."));
        } finally {
            setDeletingBusy(false);
        }
    };

    const loadTeamMembers = async (projectId) => {
        setTeamLoading(true);

        try {
            setTeamMembers(await fetchProjectMembers(projectId));
        } catch (error) {
            setTeamMembers([]);
            setTeamError(messageFrom(error, "Unable to load the team."));
        } finally {
            setTeamLoading(false);
        }
    };

    const openTeamModal = async (project) => {
        setTeamProject(project);
        setTeamMembers([]);
        setTeamError("");

        await loadTeamMembers(project.id);
    };

    const closeTeamModal = () => {
        if (teamBusyId) return;

        setTeamProject(null);
        setTeamMembers([]);
        setTeamError("");
    };

    const handleAddMember = async (employee) => {
        if (!teamProject) return;

        setTeamBusyId(employee.id);
        setTeamError("");

        try {
            const response = await addProjectMembers(teamProject.id, [
                employee.id,
            ]);

            await loadTeamMembers(teamProject.id);
            await loadProjects();

            toast.success(
                response?.message || `${employee.name} added to the project`,
            );
        } catch (error) {
            setTeamError(messageFrom(error, "Unable to add member."));
            toast.error(messageFrom(error, "Unable to add member."));
        } finally {
            setTeamBusyId("");
        }
    };

    const handleRemoveMember = async (member) => {
        if (!teamProject) return;

        setTeamBusyId(member.employee_id);
        setTeamError("");

        try {
            const response = await removeProjectMember(
                teamProject.id,
                member.employee_id,
            );

            await loadTeamMembers(teamProject.id);
            await loadProjects();

            toast.success(
                response?.message || `${member.name} removed from the project`,
            );
        } catch (error) {
            setTeamError(messageFrom(error, "Unable to remove member."));
            toast.error(messageFrom(error, "Unable to remove member."));
        } finally {
            setTeamBusyId("");
        }
    };

    return (
        <div>
            <Header onAddProject={openAddModal} />

            <StatsCards projects={projects} />

            <FilterBar
                projects={projects}
                onFilter={setVisibleProjects}
            />

            <ProjectTable
                projects={visibleProjects}
                loading={loading}
                error={loadError}
                total={projects.length}
                onEdit={openEditModal}
                onDelete={setDeleting}
                onTeam={openTeamModal}
            />

            {formOpen && (
                <AddProject
                    onClose={closeForm}
                    onSubmit={handleSubmit}
                    project={editing}
                    clients={clients}
                    employees={employees}
                    submitting={saving}
                    error={saveError}
                />
            )}

            {deleting && (
                <DeleteProjectModal
                    project={deleting}
                    onClose={() => setDeleting(null)}
                    onConfirm={handleDelete}
                    submitting={deletingBusy}
                />
            )}

            <ManageTeamModal
                project={teamProject}
                members={teamMembers}
                employees={employees}
                loading={teamLoading}
                busyId={teamBusyId}
                error={teamError}
                onAdd={handleAddMember}
                onRemove={handleRemoveMember}
                onClose={closeTeamModal}
            />
        </div>
    );
}
