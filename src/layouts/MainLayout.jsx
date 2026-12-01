import { Outlet } from "react-router-dom";

import InvitationPlayback from "../components/common/InvitationPlayback";

function MainLayout({ showPlayback }) {
  return (
    <div className="min-h-screen">
      {showPlayback && <InvitationPlayback />}
      <Outlet />
    </div>
  );
}

export default MainLayout;