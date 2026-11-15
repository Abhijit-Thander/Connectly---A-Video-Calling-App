import { useSocket } from "../context/SocketContext";

const CreateRoom = () => {
  const { socket } = useSocket();

  const initRoom = () => {
    console.log("initilize a connection", socket);
    socket.emit("create-room");
  };

  return (
    <div>
      <button className="btn btn-accent" onClick={initRoom}>
        Start a New Metting
      </button>
    </div>
  );
};

export default CreateRoom;
