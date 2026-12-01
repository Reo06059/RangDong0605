import { useState } from "react";
import { Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import MainLayout from "./layouts/MainLayout";
import InvitationOpening from "./components/common/InvitationOpening";

function App() {
  const [isOpened, setIsOpened] = useState(false);

  // Chưa mở thiệp
  if (!isOpened) {
    return (
      <InvitationOpening
        onOpen={() => setIsOpened(true)}
      />
    );
  }

  // Đã mở thiệp → mới render Home
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
      </Route>
    </Routes>
  );
}

export default App;