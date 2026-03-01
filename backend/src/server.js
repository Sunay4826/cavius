import { app } from "./app.js";
import { connectDb } from "./config/db.js";
import { env } from "./config/env.js";

const listenWithFallback = (preferredPort) =>
  new Promise((resolve, reject) => {
    let port = Number(preferredPort);

    const tryListen = () => {
      const server = app.listen(port, () => {
        resolve({ server, port });
      });

      server.once("error", (error) => {
        if (error?.code === "EADDRINUSE") {
          port += 1;
          tryListen();
          return;
        }
        reject(error);
      });
    };

    tryListen();
  });

const start = async () => {
  try {
    await connectDb();
    const { port } = await listenWithFallback(env.port);
    if (Number(port) !== Number(env.port)) {
      console.warn(`Preferred port ${env.port} is in use. Server started on port ${port}.`);
    } else {
      console.log(`Server running on port ${port}`);
    }
  } catch (error) {
    if (error?.name === "MongooseServerSelectionError") {
      console.error(
        "MongoDB connection failed. If using Atlas, allow your IP in Network Access; for local dev, use mongodb://127.0.0.1:27017/cavius_assignment"
      );
    }
    console.error("Failed to start server", error);
    process.exit(1);
  }
};

start();
