import React, { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { io } from "socket.io-client";
import Peer from "peerjs";
import { v7 as UUID } from "uuid";

const wsServer = "http://localhost:5000";

const socket = io(wsServer);

const SocketContext = createContext<any | null>(null);

type childrenProps = {
  children: React.ReactNode;
};

export const SocketProvider: React.FC<childrenProps> = ({ children }) => {
  const navigate = useNavigate();

  const [user, setUser] = useState<Peer>(); //new peer user
  const [stream, setStream] = useState<MediaStream | null>(null); //stream of the user

  const getUserMediaStream = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    setStream(stream);
  };

  useEffect(() => {
    const userId = UUID();
    const newPeer = new Peer(userId);
    setUser(newPeer);

    getUserMediaStream();

    const enterRoom = (roomId: string) => {
      navigate(`/room/${roomId}`);
    };

    const fetchUsers = ({
      roomId,
      participants,
    }: {
      roomId: string;
      participants: string[];
    }) => {
      console.log("Users in room:");
      console.log("Room ID:", roomId);
      console.log("Participants:", participants);
    };

    //we will transfer the user  to the room page when we collect an event
    socket.on("room-created", enterRoom);
    socket.on("get-users", fetchUsers);

    //cleanup function
    return () => {
      socket.off("room-created", enterRoom);
      socket.off("get-users", fetchUsers);
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, user, stream }}>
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
