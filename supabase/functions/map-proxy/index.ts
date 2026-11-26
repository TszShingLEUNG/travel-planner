import { createClient } from "npm:@supabase/supabase-js@2.112.3";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function reply(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: cors });
}

function isCoordinate(value: unknown): value is [number, number] {
  return Array.isArray(value) && value.length === 2 &&
    typeof value[0] === "number" && Number.isFinite(value[0]) && Math.abs(value[0]) <= 180 &&
    typeof value[1] === "number" && Number.isFinite(value[1]) && Math.abs(value[1]) <= 90;
}

Deno.serve(async (request: Request): Promise<Response> => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "POST") return reply({ error: "Method not allowed." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  let publicKey: unknown;
  try {
    publicKey = JSON.parse(Deno.env.get("SUPABASE_PUBLISHABLE_KEYS") || "{}").default;
  } catch {
    console.error("Map service publishable key configuration is invalid.");
    return reply({ error: "Map service is not configured. Contact the site administrator." }, 503);
  }
  const orsKey = Deno.env.get("ORS_API_KEY");
  const authorization = request.headers.get("Authorization");
  if (!url || typeof publicKey !== "string" || !publicKey || !orsKey) {
    console.error("Map service configuration is incomplete.");
    return reply({ error: "Map service is not configured. Contact the site administrator." }, 503);
  }
  if (!authorization || !authorization.startsWith("Bearer ")) {
    return reply({ error: "Sign in to use the map service." }, 401);
  }
  const client = createClient(url, publicKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false },
  });
  const { data: userData, error: authError } = await client.auth.getUser(authorization.slice(7));
  if (authError || !userData.user) return reply({ error: "Your session has expired. Sign in again." }, 401);

  let payload: Record<string, unknown>;
  try {
    const text = await request.text();
    if (text.length > 4096) return reply({ error: "Request is too large." }, 413);
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return reply({ error: "Invalid request." }, 400);
    }
    payload = parsed as Record<string, unknown>;
  } catch {
    return reply({ error: "Invalid request body." }, 400);
  }

  let endpoint: URL;
  let options: RequestInit;
  if (payload.action === "geocode" && typeof payload.address === "string" &&
      payload.address.trim().length > 0 && payload.address.length <= 200) {
    endpoint = new URL("https://api.heigit.org/pelias/v1/search");
    endpoint.searchParams.set("api_key", orsKey);
    endpoint.searchParams.set("text", payload.address.trim());
    endpoint.searchParams.set("size", "1");
    options = { method: "GET" };
  } else if (payload.action === "route" &&
      (payload.profile === "foot-walking" || payload.profile === "driving-car") &&
      Array.isArray(payload.coordinates) && payload.coordinates.length === 2 &&
      payload.coordinates.every(isCoordinate)) {
    endpoint = new URL(`https://api.heigit.org/openrouteservice/v2/directions/${payload.profile}/geojson`);
    options = {
      method: "POST",
      headers: { Authorization: orsKey, "Content-Type": "application/json" },
      body: JSON.stringify({ coordinates: payload.coordinates }),
    };
  } else {
    return reply({ error: "Invalid address or route request." }, 400);
  }

  const { data: allowed, error: quotaError } = await client.rpc("consume_map_quota");
  if (quotaError) {
    console.error("Map quota check failed:", quotaError.message);
    return reply({ error: "Map quota check failed. Contact the site administrator." }, 503);
  }
  if (allowed !== true) return reply({ error: "Map request limit reached. Try again later." }, 429);

  try {
    const upstream = await fetch(endpoint, { ...options, signal: AbortSignal.timeout(15000) });
    if (!upstream.ok) {
      console.error("Map provider returned HTTP", upstream.status);
      return reply({ error: `Map provider request failed (HTTP ${upstream.status}).` }, 502);
    }
    return reply(await upstream.json());
  } catch (error) {
    console.error("Map provider request failed:", error instanceof Error ? error.name : "unknown error");
    return reply({ error: "Map provider is unavailable. Try again later." }, 502);
  }
});
