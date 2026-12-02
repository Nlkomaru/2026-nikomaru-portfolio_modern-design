import { Hono } from "hono";
import { getPhotoEntries } from "./get-photo-entries";

export const photosRoutes = new Hono();

photosRoutes.get("/", (c) => {
  return c.json(getPhotoEntries());
});
