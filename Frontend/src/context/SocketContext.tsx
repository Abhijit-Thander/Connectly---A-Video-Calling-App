import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useState,
} from "react";
import { useNavigate } from "react-router";
import { io } from "socket.io-client";
import Peer from "peerjs";
import { v7 as UUID } from "uuid";
import { peerReducer } from "../Reducers/peerReducer";
import { addPeerAction } from "../Actions/peerAction";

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

  const [peers, dispatch] = useReducer(peerReducer, {}); //peer state management

  const getUserMediaStream = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    setStream(stream);
  };

  useEffect(() => {
    const userId = UUID();
    const newPeer = new Peer(userId, {
      host: "localhost",
      port: 5000,
      path: "/peerjs",
    });
    setUser(newPeer);

    getUserMediaStream();

    const enterRoom = (roomId: string) => {
      navigate(`meeting/${roomId}`);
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

  useEffect(() => {
    if (!user || !stream) return;
    socket.on("user-joined", ({ peerId }) => {
      const call = user.call(peerId, stream);
      console.log("Calling the new peer", peerId);
      call.on("stream", () => {
        dispatch(addPeerAction(peerId, stream));
      });
    });

    user.on("call", (call) => {
      //call when a new is joined
      call.answer(stream);
      call.on("stream", () => {
        dispatch(addPeerAction(call.peer, stream));
      });
    });

    socket.emit("ready");
  }, [user, stream]);

  return (
    <SocketContext.Provider value={{ socket, user, stream, peers }}>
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
