
import app from "./app.js";
import http from "node:http";
import "dotenv/config";


const portnormal = (val) => {
  const port = parseInt(val, 10);

  if (isNaN(port)) return val;
  if (port >= 0) return port;
  return false;
};

const port = portnormal(process.env.PORT || "3000");
app.set("port", port);
const server = http.createServer(app);

const erreur = (error) => {
  if (error.syscall !== "listen") {
    throw error;
  }

  const address = server.address();

  const message =
    typeof address === "string" ? "pipe " + address : "port " + port;

  switch (error.code) {
    case "EACCES":
      console.log(message + " vous avez besoin de vous authentifier");
      process.exit(1);
      break;

    case "EADDRINUSE":
      console.log(message + " est déjà utilisé.");
      process.exit(1);
      break;

    default:
      throw error;
  }
};

server.on("error", erreur);

server.on("listening", () => {
  const address = server.address();
  const message =
    typeof address === "string" ? "pipe " + address : "port " + port;
  console.log("le server est lancé sur " + message);
});

server.listen(port);
