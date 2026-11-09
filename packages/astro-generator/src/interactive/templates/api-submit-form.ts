import type { APIRoute } from "astro";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    const data = await request.json();
    const { formId, payload, timestamp } = data;

    if (!formId || !payload) {
      return new Response(JSON.stringify({ error: "Missing required form fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // Secure server-side webhook forwarding if configured
    const webhookTarget = process.env[`WEBHOOK_${formId.toUpperCase()}`] || process.env.GENERIC_WEBHOOK_URL;
    if (webhookTarget) {
      try {
        await fetch(webhookTarget, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ formId, payload, timestamp })
        });
      } catch (upstreamErr) {
        console.error("Upstream webhook dispatch error:", upstreamErr);
      }
    }

    return new Response(JSON.stringify({ success: true, message: "Submission accepted" }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

