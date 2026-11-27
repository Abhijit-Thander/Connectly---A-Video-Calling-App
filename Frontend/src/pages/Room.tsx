import React, { useEffect } from "react";
import { useParams } from "react-router";
import { useSocket } from "../context/SocketContext";
import UserFeed from "../components/UserFeed";

const Room: React.FC = () => {
  const { roomId } = useParams();
  const { socket, user, stream, peers } = useSocket();

  useEffect(() => {
    if (user) socket.emit("joined-room", { roomId, peerId: user._id }); //when anyone have joined to the room even the host server know that the new people has joined.
  }, [roomId, user, socket]);

  if (!roomId) {
    return <div>Loading room...</div>;
  }

  return (
    <div>
      Room:{roomId}
      <UserFeed stream={stream} />
      <div>
        <h1>Other user feed...</h1>
        {Object.keys(peers).map((peerId) => (
          <>
            <UserFeed key={peerId} stream={peers[peerId].stream} />
          </>
        ))}
      </div>
    </div>
  );
};

export default Room;
