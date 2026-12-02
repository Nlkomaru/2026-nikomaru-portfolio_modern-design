import { Hono } from "hono";
import { aboutRoutes } from "../features/about/routes";
import { photosRoutes } from "../features/photos/routes";
import { projectsRoutes } from "../features/projects/routes";
import { slideRoutes } from "../features/slide/routes";
import { sweetsRoutes } from "../features/sweets/routes";
import { type R2BucketLike } from "../features/talks/r2-env";
import { talksRoutes } from "../features/talks/routes";

export interface AppBindings {
  SLIDE_BUCKET?: R2BucketLike;
  OMOIDE_API_KEY?: string;
}

export type AppEnv = {
  Bindings: AppBindings;
};

export const app = new Hono<AppEnv>();

app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    service: "nikomaru-portfolio-headless",
    timestamp: new Date().toISOString(),
  });
});

app.route("/api/projects", projectsRoutes);
app.route("/api/about", aboutRoutes);
app.route("/api/talks", talksRoutes);
app.route("/api/slide", slideRoutes);
app.route("/slide", slideRoutes);
app.route("/api/photos", photosRoutes);
app.route("/api/sweets", sweetsRoutes);

export default app;
