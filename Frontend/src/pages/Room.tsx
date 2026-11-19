import React, { useEffect } from "react";
import { useParams } from "react-router";
import { useSocket } from "../context/SocketContext";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket, user } = useSocket();

  useEffect(() => {
    if (user) socket.emit("joined-room", { roomId, peerId: user._id }); //when anyone have joined to the room even the host server know that the new people has joined.
  }, [roomId, user,socket]);

  if (!roomId) {
    return <div>Loading room...</div>;
  }

  return <div>Room:{roomId} </div>;
};

export default Room;
