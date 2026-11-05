import { createServer } from "node:http";
import app from "./src/app.ts";
import { Config } from "./src/config/ServerConfig.ts";
import { Server } from "socket.io";

const server = createServer(app);

const io = new Server(server);

io.on("connection", (socket) => {
  console.log("a user connected");
});

server.listen(Config.PORT, () => {
  console.log(`Server is running on port ${Config.PORT}`);
});
