import pino from "pino";
import { randomUUID } from "node:crypto";

export const logger = pino({
  level: process.env.NODE_ENV === "production" ? "info" : "debug",
  base: undefined,
  timestamp: pino.stdTimeFunctions.isoTime,
});

export const genReqId = () => randomUUID();
