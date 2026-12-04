const net = require("node:net");

const host = "127.0.0.1";
const port = Number(process.env.PORT || 5000);
const deadline = Date.now() + 120_000;

function waitForBackend() {
  const socket = net.createConnection({ host, port });

  socket.once("connect", () => {
    socket.destroy();
    console.log(`Backend is ready on ${host}:${port}; starting frontend.`);
  });

  socket.once("error", () => {
    socket.destroy();

    if (Date.now() >= deadline) {
      console.error(`Backend did not become ready on ${host}:${port} within 2 minutes.`);
      process.exit(1);
    }

    setTimeout(waitForBackend, 300);
  });
}

waitForBackend();
