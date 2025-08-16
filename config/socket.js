let io;

function initIO(server) {
  const { Server } = require("socket.io");
  io = new Server(server, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    console.log("New socket connected:", socket.id);

    socket.on("joinOrderRoom", (orderId) => {
      socket.join(`order_${orderId}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) throw new Error("Socket.io not initialized!");
  return io;
}

module.exports = { initIO, getIO };
