import { useEffect, useState } from "react";
import StatsCards from "../components/crm/StatsCards";
import LeadsTable from "../components/crm/Table";
import AddLeadModal from "../components/crm/LeadForm";
import EditLeadModal from "../components/crm/EditLeadForm";
import ConvertLeadModal from "../components/crm/ClientForm";
import LeadFilter from "../components/crm/Leadfilter";

import { useDispatch, useSelector } from "react-redux";
import {
  createLeads,
  editLeads,
  getLeads,
  leadConversion,
} from "../redux/slices/crm/leadThunk";

export default function LeadsManagment() {
  const [open, setOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [convertOpen, setConvertOpen] = useState(false);

  const [convertData, setConvertData] = useState(null);
  const [selectedLead, setSelectedLead] = useState(null);
  const [filteredLeads, setFilteredLeads] = useState([]);

  const leads = useSelector((state) => state.leads.leads);

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getLeads());
  }, [dispatch]);

  useEffect(() => {
    if (leads) {
      setFilteredLeads(leads);
    }
  }, [leads]);

  return (
    <div className="p-4">

      <StatsCards
        data={leads}
        onAddLead={() => setOpen(true)}
      />

      <div className="mt-4">
        <LeadFilter
          leads={leads || []}
          onFilter={setFilteredLeads}
        />
      </div>

      <div className="mt-4">
        <LeadsTable
          leads={filteredLeads}
          onEdit={(data) => {
            setSelectedLead(data);
            setEditOpen(true);
          }}
          onConvert={(data) => {
            setConvertData(data);
            setConvertOpen(true);
          }}
        />
      </div>

      <AddLeadModal
        open={open}
        onClose={() => setOpen(false)}
        onSubmit={async (values) => {
          await dispatch(createLeads(values));
          dispatch(getLeads());
        }}
      />

      <EditLeadModal
        open={editOpen}
        data={selectedLead}
        onClose={() => {
          setEditOpen(false);
          setSelectedLead(null);
        }}
        onSubmit={async (values) => {
          await dispatch(editLeads(values));
          dispatch(getLeads());
        }}
      />

      <ConvertLeadModal
        open={convertOpen}
        data={convertData}
        onClose={() => setConvertOpen(false)}
        onSubmit={async (values) => {
          await dispatch(leadConversion(values));
          dispatch(getLeads());
          setConvertOpen(false);
        }}
      />
    </div>
  );
}