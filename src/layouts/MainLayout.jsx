import { Outlet } from "react-router-dom";

function MainLayout() {
  return (
    <div className="min-h-screen bg-[#fffaf7] text-[#4a3b36]">
      <Outlet />
    </div>
  );
}

export default MainLayout;