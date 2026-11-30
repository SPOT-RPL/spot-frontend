import { sidebarMenus } from "@/config/sidebar.config";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { LogOut, PanelRight } from "lucide-react";
import { NavLink } from "react-router";

import LogoSPOT from "@/assets/logo_spot.png";

export default function Sidebar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(true);

  // ambil semua roel
  const menuItems = user?.role ? sidebarMenus[user.role] : [];

  return (
    <aside
      className={`flex flex-col h-screen bg-[#F4F6F8] border-r transition-all ${open ? "w-64 p-4" : "w-20 p-4 flex items-center"}`}
    >
      {/*header sidebar */}
      <div className="flex items-center justify-between mb-6">
        {open && (
          <h1 className="font-bold text-2xl">
            <img src={LogoSPOT} alt="SPOT" className="max-w-32"></img>
          </h1>
        )}
        <div
          onClick={() => setOpen(!open)}
          className="cursor-pointer bg-white w-8 h-8 rounded-[12px] flex justify-center items-center p-1"
        >
          <PanelRight className="w-4 h-4" />
        </div>
      </div>

      {/* list menu */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        <span className="text-xs font-semibold text-gray-400 mb-2 tracking-widest">
          {open ? "UTAMA" : "•••"}
        </span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isRoot =
            item.path === "/admin" ||
            item.path === "/dosen" ||
            item.path === "/mahasiswa";
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={isRoot}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${isActive ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900"}`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {open && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="pt-4 border-t border-gray-200 mt-auto">
        <div
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {open && <span>Keluar</span>}
        </div>
      </div>
    </aside>
  );
}
