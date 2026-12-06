import { useDispatch, useSelector } from "react-redux";
import StatsCards from "../components/crm/clients/StatsCards";
import Table from "../components/crm/clients/Table"
import { useEffect, useState } from "react";
import { getClients, updateClient } from "../redux/slices/crm/leadThunk";
import EditClientModal from "../components/crm/clients/ClientEditForm";
import ClientFilter from "../components/crm/clients/Filter";
export default function Clientmanagement() {
    const clients = useSelector((state) => state.leads.clients)
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [filteredClients, setFilteredClients] = useState([]);
    const [clientData, setClientData] = useState(null)
    const dispatch = useDispatch()
    useEffect(() => {
        dispatch(getClients())
    }, [])
    useEffect(() => {
        setFilteredClients(clients);
    }, [clients]);
    const handleEdit = (client) => {
        setClientData(client);
        setIsEditOpen(true);
    };

    const handleCloseEdit = () => {
        setIsEditOpen(false);
        setClientData(null);
    };
    return (
        <div>
            <StatsCards data={clients} />
            <ClientFilter clients={clients} onFilter={setFilteredClients}/>
            <Table leads={filteredClients} onEdit={handleEdit} />
            {isEditOpen && (
                <EditClientModal
                    open={isEditOpen}
                    client_id={clientData.id}
                    onClose={handleCloseEdit}
                    onSubmit={async (values) => {
                        await dispatch(updateClient(values))
                        dispatch(getClients())
                        setIsEditOpen(!isEditOpen)
                    }}
                />
            )}
        </div>
    )
}