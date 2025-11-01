import http from "http";
import SocketService from "./services/socket.js";

async function init() {
  const httpServer = http.createServer();
  const socketService = new SocketService(httpServer);
  const PORT = process.env.PORT || 8000;

  socketService.initListeners();

  httpServer.listen(PORT, () => {
    console.log(`HTTP server is running on port ${PORT}`);
  });
}

init();
