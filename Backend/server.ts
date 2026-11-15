import { createServer } from "node:http";
import app from "./src/app.ts";
import { Config } from "./src/config/ServerConfig.ts";
import { Server } from "socket.io";
import { ExpressPeerServer } from "peer";
import roomHandler from "./src/handlers/roomHandlers.ts";

const server = createServer(app);
// const pServer = app.listen(9000);

export const peerServer = ExpressPeerServer(server, {
  path: "/myapp",
  corsOptions: { origin: Config.FRONTEND_URL },
});

app.use("/peerjs", peerServer);

const io = new Server(server, {
  cors: {
    origin: Config.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("a user connected", socket.id);
  roomHandler(socket); // pass the socket connection to the room handler for room creation and joining
  socket.on("disconnect", () => {
    console.log("User Disconnect");
  });
});

peerServer.on("connection", (client) => {
  console.log("Connected:", client.getId());
});

server.listen(Config.PORT, () => {
  console.log(`Server is running on port ${Config.PORT}`);
});
