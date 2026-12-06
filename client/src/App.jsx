import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Layout from "./components/layout/Layout";
import EmployeeDirectory from "./pages/Employee";
import AddEmployee from "./pages/AddEmployee";
import { Route, Routes, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import EmployeeContent from "./pages/EmployeeProfile";
import AttendanceDirectory from "./pages/Attendance";
import MyAttendance from "./pages/MyAttendance";
import MyLeaves from "./pages/MyLeaves";
import LeaveManagment from "./pages/Leaves";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AssetManagement from "./pages/AssetManagement";
import AssetForm from "./components/AssetManagment/AssetForm";
import LeadsManagment from "./pages/LeadsManagment";
import Clientmanagement from "./pages/ClientManagement";
import ClientPortalLogin from "./pages/ClientLogin";
import ClientDashboard from "./pages/ClientDashboard";
import ProjectManagment from "./pages/ProjectManagment";
import ProductBacklog from "./pages/ProductBacklog";
import SprintManagement from "./pages/SprintManagement";
import Tasks from "./pages/Tasks";
import SlaMonitoring from "./pages/SlaMonitoring";
import SupportHub from "./pages/SupportHub";
import SupportChatPage from "./pages/SupportChatPage";
import SupportTickets from "./pages/SupportTickets";
import ClientSupport from "./pages/ClientSupport";

function App() {
  const authenticated = useSelector((state) => state.auth.isAuthenticated)
  console.log(authenticated);

  return (

    <Routes>
      <Route path="/" element={authenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route element={<ProtectedRoute />}>

        <Route element={<Layout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<EmployeeDirectory />} />
          <Route path="/add_employees" element={<AddEmployee />} />
          <Route path="/ViewProfile/:id" element={<EmployeeContent />} />
          <Route path="/attendance" element={<AttendanceDirectory />} />
          <Route path="/my-attendance" element={<MyAttendance />} />
          <Route path="/my-leaves" element={<MyLeaves />} />
          <Route path="/leave" element={<LeaveManagment />} />
          <Route path="/asset" element={<AssetManagement />} />
          <Route path="/assetForm" element={<AssetForm />} />
          <Route path="/leads" element={<LeadsManagment/>} />
          <Route path="/customers" element={<Clientmanagement/>} />
          <Route path="/clientDashboard" element={<ClientDashboard/>}/>
          <Route path="/projectManagment" element={<ProjectManagment/>} />
          <Route path="/productBacklog" element={<ProductBacklog/>} />
          <Route path="/sprints" element={<SprintManagement/>} />
          <Route path="/tasks" element={<Tasks/>} />
          <Route path="/sla" element={<SlaMonitoring/>} />
          <Route path="/support" element={<SupportHub/>} />
          <Route path="/support/chat" element={<SupportChatPage/>} />
          <Route path="/support/tickets" element={<SupportTickets/>} />
          <Route path="/support/sla" element={<SlaMonitoring/>} />
        </Route>
      </Route>
          <Route path="/clientSupport" element={<ClientSupport/>} />
          <Route path="/clientLoginpage" element={<ClientPortalLogin/>}/>
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>

  )
}

export default App;
