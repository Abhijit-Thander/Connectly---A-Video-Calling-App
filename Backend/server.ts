import { createServer } from "node:http";
import app from "./src/app.ts";
import { Config } from "./src/config/ServerConfig.ts";

const server = createServer(app);

server.listen(Config.PORT, () => {
  console.log(`Server is running on port ${Config.PORT}`);
});
