import { RiVideoAddLine } from "react-icons/ri";
import { useSocket } from "../context/SocketContext";

const CreateRoom = () => {
  const { socket } = useSocket();

  const initRoom = () => {
    console.log("initilize a connection", socket);
    socket.emit("create-room");
  };

  return (
    <button
      onClick={initRoom}
      className="flex gap-2 items-center rounded-full px-4 py-2 text-white bg-[#1A73E8] hover:bg-[#1765cc]"
    >
      <RiVideoAddLine />
      <span>New meeting</span>
    </button>
  );
};

export default CreateRoom;
