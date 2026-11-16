import { useSocket } from "../context/SocketContext";

const CreateRoom = () => {
  const { socket } = useSocket();

  const initRoom = () => {
    console.log("initilize a connection", socket);
    socket.emit("create-room");
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <button className="btn btn-accent" onClick={initRoom}>
        Start a New Metting
      </button>
    </div>
  );
};

export default CreateRoom;
