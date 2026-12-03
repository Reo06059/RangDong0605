import InvitationPlayback from "../components/common/InvitationPlayback";

function MainLayout({ showPlayback, children }) {
  return (
    <div className="min-h-screen">
      {showPlayback && <InvitationPlayback />}
      {children}
    </div>
  );
}

export default MainLayout;
