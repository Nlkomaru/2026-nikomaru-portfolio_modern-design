import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";
import { handleSlideRequest } from "../../features/slide/slide-proxy";
import type { R2Env } from "../../features/talks/r2-env";

export const Route = createFileRoute("/slide/$")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const splat = params._splat ?? "";
        const bucket = (env as unknown as R2Env).SLIDE_BUCKET;
        return handleSlideRequest(request.url, splat, bucket);
      },
    },
  },
});
