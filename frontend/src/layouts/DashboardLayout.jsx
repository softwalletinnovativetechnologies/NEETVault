import { Outlet } from "react-router-dom";

import Sidebar from "../components/dashboard/Sidebar";
import TopNavbar from "../components/dashboard/TopNavbar";

const DashboardLayout = () => {
  return (
    <div className="h-screen w-full overflow-hidden bg-[#f6f8f7]">
      <div className="flex h-screen w-full">
        {/* =====================================================
            SIDEBAR
        ====================================================== */}
        <div className="hidden h-screen w-[280px] shrink-0 lg:block">
          <Sidebar />
        </div>

        {/* =====================================================
            MAIN APPLICATION
        ====================================================== */}
        <div className="flex h-screen min-w-0 flex-1 flex-col">
          {/* TOP NAVBAR */}
          <div className="z-30 shrink-0">
            <TopNavbar />
          </div>

          {/* =================================================
              SCROLLABLE CONTENT
          ================================================== */}
          <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden">
            <div className="mx-auto w-full max-w-[1600px] p-4 sm:p-5 lg:p-7">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
