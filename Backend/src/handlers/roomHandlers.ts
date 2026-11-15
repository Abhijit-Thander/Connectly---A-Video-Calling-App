import { Socket } from "socket.io";
import { v4 as uuidv4 } from "uuid";

const roomHandler = (socket: Socket) => {
  const createRoom = () => {
    const roomId = uuidv4(); //unique room id in which multiple connection will exchange data.
    socket.join(roomId); // we will join the room with the unique room id.
    socket.emit("room-created", roomId); //emit an event from server to client with the room id.
    console.log("room created with the id", roomId);
  };

  const joinRoom = () => {
    console.log("New room joined");
  };

  socket.on("create-room", createRoom);
  socket.on("join-room", joinRoom);
};

export default roomHandler;
