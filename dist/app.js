import express from "express";
import { correlationId } from "./common/correlation/correlationId.js";
import { routes } from "./routes.js";
import bodyParser from "body-parser";
export function createApp() {
    const app = express();
    app.use(express.json());
    app.use(bodyParser.json());
    app.use(correlationId);
    app.use('/api', routes);
    return app;
}
