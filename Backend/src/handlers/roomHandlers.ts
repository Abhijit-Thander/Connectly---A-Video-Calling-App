import { Socket } from "socket.io";
import { v4 as uuidv4 } from "uuid";
import { RoomParams } from "../types/RoomParams.ts";

const rooms: Record<string, string[]> = {}; // this object will store the room id and the peer ids of the users who have joined the room.

const roomHandler = (socket: Socket) => {
  const createRoom = () => {
    const roomId = uuidv4(); //unique room id in which multiple connection will exchange data.
    socket.join(roomId); // we will join the room with the unique room id.

    rooms[roomId] = []; // we will create an empty array for the room id in which we will store the peer ids of the users who have joined the room.

    socket.emit("room-created", roomId); //emit an event from server to client with the room id.
    console.log("room created with the id", roomId);
  };

  // this function will execute when any user has joined the room and it will log the room id and peer id of the user who has joined the room.
  const joinedRoom = ({ roomId, peerId }: RoomParams) => {
    if (rooms[roomId]) {
      console.log(
        `A new user has joined with, room id is:${roomId} & peerId is ${peerId}`,
      );
      rooms[roomId].push(peerId);
      socket.join(roomId); // we will join the room with the unique room id.

      //wheneven anyone join the room
      socket.on("ready", () => {
        socket.to(roomId).emit("user-joined", { peerId });
      });

      //logging purpose
      socket.emit("get-users", {
        roomId,
        participants: rooms[roomId],
      }); //emit an event from server to client with the peer ids of the users who have joined the room.
    }
  };

  socket.on("create-room", createRoom);
  socket.on("joined-room", joinedRoom);
};

export default roomHandler;
