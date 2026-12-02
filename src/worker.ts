import handler from "@tanstack/react-start/server-entry";
import { app as apiApp, type AppBindings } from "./api/app";

export default {
  fetch(request: Request, env: AppBindings, ctx: ExecutionContext) {
    const url = new URL(request.url);
    if (
      url.pathname === "/api" ||
      url.pathname.startsWith("/api/") ||
      url.pathname === "/slide" ||
      url.pathname.startsWith("/slide/")
    ) {
      return apiApp.fetch(request, env, ctx);
    }
    return handler.fetch(request, { context: env as unknown as Record<string, unknown> });
  },
};
