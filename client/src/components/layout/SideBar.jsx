import {
  LayoutDashboard,
  User,
  CalendarDays,
  CalendarCheck,
  ClipboardList,
  Clock3,
  LogOut,
  Laptop,
  FileText,
  Receipt,
  CircleDollarSign,
  CreditCard,
  WalletCards,
  ChartNoAxesCombined,
  FileBarChart,
  UserPlus,
  Users,
  Timer,
  Headset,
  FolderKanban,
  ListTodo,
  Rocket,
  Kanban,
  Leaf,
  MessageCircle,
  ClipboardCheck,
  Ticket,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import novexa from "../../assets/novexa-logo.png"
import { logout } from "../../redux/slices/auth/authSlice";
import { useLocation, useNavigate } from "react-router-dom";

const menus = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
    access: ["all"]
  },
  {
    name: "My Attendance",
    icon: CalendarCheck,
    path: "/my-attendance",
    access: ["all"]
  },
  {
    name: "My Leaves",
    icon: Leaf,
    path: "/my-leaves",
    access: ["all"]
  },
  {
    name: "Employee Management",
    icon: User,
    path: "/employees",
    access: ["HR"]
  },
  {
    name: "Attendance Management",
    icon: CalendarDays,
    path: "/attendance",
    access: ["HR"]
  },
  {
    name: "Leaves Management",
    icon: ClipboardList,
    path: "/leave",
    access: ["HR"]
  },
  {
    name: "Asset Management",
    icon: Laptop,
    path: "/asset",
    access: ["Accountant"]
  },


 
  // {
  //   name: "Payments",
  //   icon: WalletCards,
  //   path: "/payments",
  //   access: ["Accountant"]
  // },
  // {
  //   name: "Budgets",
  //   icon: ChartNoAxesCombined,
  //   path: "/budgets",
  //   access: ["Accountant"]
  // },

  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/clientDashboard",
    access: ["Client"]
  },
  {
    name: "Meetings",
    icon: CalendarDays,
    path: "/meetings",
    access: ["Client"]
  },
  {
    name: "SLA monitoring",
    icon: Timer,
    path: "/sla",
    access: ["Client"]
  },
  {
    name: "Support",
    icon: Headset,
    path: "/support",
    access: ["Client"]
  },
  {
    name: "Leads managment",
    icon: UserPlus,
    path: "/leads",
    access: ["Sales"]
  },
  {
    name: "Customers managment",
    icon: Users,
    path: "/customers",
    access: ["Sales"]
  },
  {
    name: "Project managment",
    icon: FolderKanban,
    path: "/projectmanagment",
    access: ["Project"]
  },
  {
    name: "Product backlog",
    icon: ListTodo,
    path: "/productBacklog",
    access: ["Project"]
  },
  {
    name: "Sprints",
    icon: Rocket,
    path: "/sprints",
    access: ["Project"]
  },
  {
    name: "Tasks",
    icon: Kanban,
    path: "/tasks",
    access: ["Engineer"]
  },
  {
    name: "Chat",
    icon: MessageCircle,
    path: "/support/chat",
    access: ["Support"]
  },
  {
    name: "Tickets",
    icon: Ticket,
    path: "/support/tickets",
    access: ["Support"]
  },
  {
    name: "SLA Monitoring",
    icon: Timer,
    path: "/support/sla",
    access: ["Support"]
  },

];

export default function Sidebar() {

  const dispatch = useDispatch()
  const nav = useNavigate();
  const location = useLocation()
  const role = useSelector((state) => state.auth.user.data?.Role)
  // const accessibleItems = menus.filter((menu) => menu.roles.includes(role))

  const accessibleItems = menus.filter((menu) => {
    if (role?.toLowerCase() === "client") {
      return menu.access.includes("Client");
    }

    if (menu.access == "all") {
      return true
    }

    return menu.access.some((access) => role?.toLowerCase().includes(access.toLowerCase()))
  })

  return (
    <aside className="w-72 bg-white border-r border-gray-200 flex flex-col h-screen">

      {/* Logo */}

      {/* Logo */}
      <div className="flex items-center justify-center pt-12 h-28">
        <img
          src={novexa}
          alt="Novexa"
          className="w-44 h-auto"
        />
      </div>

      {/* Menu */}

      <div className="flex-1 py-15">

        {accessibleItems.map((menu) => {

          const Icon = menu.icon;

          return (

            <button
              key={menu.name}
              onClick={() => {
                nav(menu.path)
              }}
              className={`w-full flex items-center gap-4 px-7 py-4 transition-all

              ${location.pathname === menu.path || location.pathname.startsWith(menu.path + "/")
                  ? "bg-blue-50 text-blue-700 border-r-4 border-blue-700"
                  : "hover:bg-gray-100 text-gray-600"
                }`}
            >

              <Icon size={19} />

              <span className="font-medium">
                {menu.name}
              </span>

            </button>

          );
        })}
      </div>

      {/* Bottom */}

      {/* Bottom */}

      <div className="border-t border-gray-200 p-5 space-y-2">

        <button
          className="
      flex w-full items-center gap-3
      rounded-lg px-4 py-3
      text-gray-700
      hover:bg-gray-100
      transition
    "
        >
          <Clock3 size={18} />

          <span className="font-medium">
            Change Password
          </span>

        </button>

        <button
          className="
      flex w-full items-center gap-3
      rounded-lg px-4 py-3
      text-red-600
      hover:bg-red-50
      transition
    "
          onClick={() => {
            dispatch(logout())
            nav("/")

          }}
        >
          <LogOut size={18} />

          <span className="font-medium">
            Sign Out
          </span>

        </button>

      </div>

    </aside>
  );
}