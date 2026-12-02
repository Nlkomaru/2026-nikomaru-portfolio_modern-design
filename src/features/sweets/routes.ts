import { Hono } from "hono";
import { sweets } from "./sweets";

export const sweetsRoutes = new Hono();

sweetsRoutes.get("/", (c) => {
  return c.json(sweets);
});
