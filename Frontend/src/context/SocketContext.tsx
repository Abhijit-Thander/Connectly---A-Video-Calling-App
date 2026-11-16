import React, { createContext, useContext, useEffect } from "react";
import { useNavigate } from "react-router";
import { io } from "socket.io-client";

const wsServer = "http://localhost:5000";

const socket = io(wsServer);

const SocketContext = createContext<any | null>(null);

type childrenProps = {
  children: React.ReactNode;
};

export const SocketProvider: React.FC<childrenProps> = ({ children }) => {
  const navigate = useNavigate();

  useEffect(() => {
    const enterRoom = (roomId: string) => {
      navigate(`/room/${roomId}`);
    };

    //we will transfer the user  to the room page when we collect an event
    socket.on("room-created", enterRoom);

    //cleanup function
    return () => {
      socket.off("room-created", enterRoom);
    };
  }, []);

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
