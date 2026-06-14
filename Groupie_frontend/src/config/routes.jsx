import { Routes, Route } from "react-router-dom";

import JoinCreateChat from "../Components/JoinCreateChat.jsx";
import ChatPage from "../Components/ChatPage.jsx";
import NotFound from "../Components/NotFound.jsx";

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<JoinCreateChat />} />
      <Route path="/chat" element={<ChatPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;