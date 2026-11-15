import React, { createContext, useContext } from "react";
import { io } from "socket.io-client";

const wsServer = "http://localhost:5000";

const socket = io(wsServer);

const SocketContext = createContext<any | null>(null);

type childrenProps = {
  children: React.ReactNode;
};

export const SocketProvider: React.FC<childrenProps> = ({ children }) => {
  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};

// Custom useSocket hook with error boundary protection
export const useSocket = () => {
  const context = useContext(SocketContext);

  if (context === undefined) {
    throw new Error("useSocket must be used within a SocketProvider");
  }

  return context;
};
