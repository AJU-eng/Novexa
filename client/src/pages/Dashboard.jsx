import Announcement from "../components/dashboard/Announcements";
import AttendanceCard from "../components/dashboard/Attendance";
import Greeting from "../components/dashboard/Greeting";
import OverdueTasks from "../components/dashboard/OverDueTask";
import PendingLeaves from "../components/dashboard/PendingLeaves";
import ProgressCard from "../components/dashboard/ProgressCard";
import UpcomingMeeting from "../components/dashboard/Upcoming";
import DirectoryHeader from "../components/Employees/Header";
import StatsCards from "../components/Employees/StatsCard";
import Layout from "../components/layout/Layout";
import DashboardLayout from "../components/layout/Layout";
import EmployeeDirectory from "./Employee";

export default function Dashboard() {
  return (
    <>
      <Greeting />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 mt-5 items-start">
        <AttendanceCard />
        <ProgressCard />
        <UpcomingMeeting />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 mt-5">
        <OverdueTasks />
        <PendingLeaves />
      </div>

      <div className="mt-5">
        <Announcement />
      </div>
    </>
  );
}