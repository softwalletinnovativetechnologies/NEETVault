import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar from "../components/admin/AdminNavbar";

const AdminLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const toggleSidebar = () => {
      setMobileOpen((current) => !current);
    };

    window.addEventListener("toggle-admin-sidebar", toggleSidebar);

    return () => {
      window.removeEventListener("toggle-admin-sidebar", toggleSidebar);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <AdminSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      <div className="lg:pl-72">
        <AdminNavbar />

        <main className="min-h-[calc(100vh-80px)] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
