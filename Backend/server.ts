import { createServer } from "node:http";
import app from "./src/app.ts";
import { Config } from "./src/config/ServerConfig.ts";
import { Server } from "socket.io";
import { ExpressPeerServer } from "peer";

const server = createServer(app);
const pServer = app.listen(9000);

const peerServer = ExpressPeerServer(pServer, {
  path: "/myapp",
});

const io = new Server(server, {
  cors: {
    origin: Config.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("a user connected");
});

peerServer.on("connection", (client) => {
  console.log("Connected:", client.getId());
});

server.listen(Config.PORT, () => {
  console.log(`Server is running on port ${Config.PORT}`);
});
