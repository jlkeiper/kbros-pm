import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  FolderKanban,
  ListTodo,
  Lightbulb,
  FileText,
  LogOut,
} from "lucide-react";
import { useAuth } from "../../lib/auth";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/queue", label: "Work Queue", icon: ListTodo },
  { to: "/ideas", label: "Ideas", icon: Lightbulb },
  { to: "/reports", label: "Reports", icon: FileText },
];

export function Sidebar() {
  const { signOut } = useAuth();

  return (
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[#16213e] border-r border-white/[0.06] flex flex-col z-20">
      <div className="px-5 py-4 border-b border-white/[0.06]">
        <h1 className="text-xl font-bold text-[#e94560] tracking-tight">
          KBros PM
        </h1>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive
                  ? "text-[#e94560] bg-[#e94560]/10"
                  : "text-[#eee] hover:bg-white/5"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-white/[0.06]">
        <button
          onClick={() => void signOut()}
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-[#a0a0b8] hover:text-[#eee] hover:bg-white/5 transition-colors w-full"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
