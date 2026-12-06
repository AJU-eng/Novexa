import { Outlet } from "react-router-dom";
import Header from "./Header";
import Sidebar from "./SideBar";


export default function Layout({ children }) {
  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">

      {/* Sidebar */}
      <Sidebar/>

      {/* Main Section */}
      <div className="flex flex-1 flex-col overflow-hidden">

        {/* Header */}
        <Header/>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <Outlet/>
        </main>

      </div>

    </div>
  );
}