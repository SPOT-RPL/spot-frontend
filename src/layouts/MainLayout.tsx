import Sidebar from "@/components/sidebar/Sidebar";
import { Outlet } from "react-router";
export default function MainLayout() {
  return (
    <div className="h-screen flex overflow-hidden">
      <Sidebar />
      <main className="relative flex-1 min-w-0 min-h-0 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
