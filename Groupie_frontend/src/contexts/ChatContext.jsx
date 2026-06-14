import React, { createContext, useContext, useState } from "react";

export const ChatContext = createContext();

export const useChatContext = () => {
  return useContext(ChatContext);
};

export const ChatProvider = ({ children }) => {

  const [currentUser, setCurrentUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user")) || null;
  });

  const [roomId, setRoomId] = useState(() => {
    return localStorage.getItem("roomId") || null;
  });

  const [connected, setConnected] = useState(() => {
    return localStorage.getItem("connected") === "true";
  });

  return (
    <ChatContext.Provider value={{
      currentUser,
      setCurrentUser,
      roomId,
      setRoomId,
      connected,
      setConnected
    }}>
      {children}
    </ChatContext.Provider>
  );
};

export default {ChatProvider};