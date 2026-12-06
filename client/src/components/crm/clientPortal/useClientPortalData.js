import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchBacklogs, fetchWorkTypes } from "../../backlog/backlogApi";
import { buildLookup } from "../../backlog/backlogUtils";
import {
    fetchClients,
    fetchProjectMembers,
    fetchProjects,
    messageFrom,
} from "../../project/projectApi";
import { fetchSprints } from "../../sprint/sprintApi";

const byId = (value) => String(value ?? "").trim();

const sortByNumber = (list) =>
    [...list].sort((a, b) => (a?.sprint_number ?? 0) - (b?.sprint_number ?? 0));

export default function useClientPortalData() {
    const [projects, setProjects] = useState([]);
    const [clients, setClients] = useState([]);
    const [backlogs, setBacklogs] = useState([]);
    const [sprints, setSprints] = useState([]);
    const [workTypes, setWorkTypes] = useState([]);
    const [membersState, setMembersState] = useState({ projectId: "", list: [] });
    const [membersLoading, setMembersLoading] = useState(false);
    const [selectedProjectId, setSelectedProjectId] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [reloadKey, setReloadKey] = useState(0);

    const reload = useCallback(() => setReloadKey((key) => key + 1), []);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            setLoading(true);
            setError("");

            const results = await Promise.allSettled([
                fetchProjects(),
                fetchClients(),
                fetchBacklogs(),
                fetchSprints(),
                fetchWorkTypes(),
            ]);

            if (cancelled) return;

            setProjects(results[0].status === "fulfilled" ? results[0].value : []);
            setClients(results[1].status === "fulfilled" ? results[1].value : []);
            setBacklogs(results[2].status === "fulfilled" ? results[2].value : []);
            setSprints(results[3].status === "fulfilled" ? results[3].value : []);
            setWorkTypes(results[4].status === "fulfilled" ? results[4].value : []);

            const failure = results.find((result) => result.status === "rejected");

            setError(
                failure
                    ? messageFrom(failure.reason, "Could not load project data.")
                    : "",
            );

            setLoading(false);
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [reloadKey]);

    const activeProjectId = useMemo(() => {
        const stillExists =
            selectedProjectId &&
            projects.some((item) => byId(item?.id) === byId(selectedProjectId));

        if (stillExists) return selectedProjectId;

        const preferred = projects.find((item) => item?.status === "Active") || projects[0];

        return byId(preferred?.id);
    }, [projects, selectedProjectId]);

    const project = useMemo(
        () => projects.find((item) => byId(item?.id) === byId(activeProjectId)) || null,
        [projects, activeProjectId],
    );

    useEffect(() => {
        if (!activeProjectId) return;

        let cancelled = false;

        const load = async () => {
            setMembersLoading(true);

            try {
                const result = await fetchProjectMembers(activeProjectId);

                if (!cancelled) {
                    setMembersState({ projectId: activeProjectId, list: result });
                }
            } catch {
                if (!cancelled) {
                    setMembersState({ projectId: activeProjectId, list: [] });
                }
            } finally {
                if (!cancelled) setMembersLoading(false);
            }
        };

        load();

        return () => {
            cancelled = true;
        };
    }, [activeProjectId, reloadKey]);

    const members = useMemo(
        () =>
            byId(membersState.projectId) === byId(activeProjectId)
                ? membersState.list
                : [],
        [membersState, activeProjectId],
    );

    const client = useMemo(() => {
        if (!project?.client_id) return null;

        return clients.find((item) => byId(item?.id) === byId(project.client_id)) || null;
    }, [clients, project]);

    const projectSprints = useMemo(() => {
        if (!project?.id) return [];

        return sortByNumber(
            sprints.filter((item) => byId(item?.project_id) === byId(project.id)),
        );
    }, [sprints, project]);

    const deliverables = useMemo(() => {
        if (!project?.id) return [];

        return backlogs
            .filter((item) => byId(item?.project_id) === byId(project.id))
            .sort((a, b) => new Date(b?.created_at || 0) - new Date(a?.created_at || 0));
    }, [backlogs, project]);

    const currentSprint = useMemo(() => {
        if (!projectSprints.length) return null;

        return (
            projectSprints.find((item) => item?.status === "Active") ||
            projectSprints[projectSprints.length - 1]
        );
    }, [projectSprints]);

    const workTypeNames = useMemo(() => buildLookup(workTypes), [workTypes]);

    return {
        projects,
        project,
        client,
        sprints: projectSprints,
        currentSprint,
        deliverables,
        workTypeNames,
        members,
        membersLoading,
        loading,
        error,
        reload,
        selectedProjectId: activeProjectId,
        setSelectedProjectId,
    };
}
