import express from "express";
import type { Express } from "express";
import dotenv from "dotenv";
import { errorMiddleware } from "./middlwares/Error.js";
import { unknownRouteHandler } from "./utils/unkownRouteHandler.js";
import { logger } from "./middlwares/Logger.js";
import { startServer } from "./config/startServer.js";
import dropRouter from "./routes/drop.routes.js";
import checkRedis from "./config/connectRedis.js";
dotenv.config({ path: "../../env/server.env" });

export const app: Express = express();

app.use(express.json());
app.use(logger);

app.use("/api", dropRouter);

app.use(unknownRouteHandler);
app.use(errorMiddleware);

app.listen(process.env.PORT, async () => {
  try {
    await checkRedis();
    console.log(`Server running at port:${process.env.PORT}`);
  } catch (error) {
    console.log("Something went wrong while starting the server");
  }
});
