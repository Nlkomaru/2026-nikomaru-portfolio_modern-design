import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: IndexPage,
});

function IndexPage() {
  return (
    <main>
      <h1>nikomaru-portfolio-headless</h1>
      <p>Headless API server running on Cloudflare Workers.</p>
      <ul>
        <li>
          <a href="/api/health">/api/health</a>
        </li>
      </ul>
    </main>
  );
}
