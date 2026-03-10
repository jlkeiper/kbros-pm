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
    <aside className="fixed left-0 top-0 h-screen w-[240px] bg-[#1a1a1a] border-r border-[#2a2a2a] flex flex-col z-20">
      <div className="px-5 py-4 border-b border-[#2a2a2a]">
        <h1 className="text-xl font-bold text-amber-500 tracking-tight">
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
                  ? "text-amber-500 bg-amber-500/10"
                  : "text-[#f0f0f0] hover:bg-[#2a2a2a]"
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-[#2a2a2a]">
        <button
          onClick={() => void signOut()}
          className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-[#666] hover:text-[#f0f0f0] hover:bg-[#2a2a2a] transition-colors w-full"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
