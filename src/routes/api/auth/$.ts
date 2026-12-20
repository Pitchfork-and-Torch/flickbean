import { createFileRoute } from "@tanstack/react-router";

async function handleAuth({ request }: { request: Request }): Promise<Response> {
  const { auth } = await import("@/lib/auth/server");
  return auth.handler(request);
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: handleAuth,
      POST: handleAuth,
    },
  },
});
