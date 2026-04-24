import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Payload = {
  stripe_customer_id: string;
  business_name: string;
  phone: string;
  hours: string;
  service_area: string;
  state: string;
  zip: string;
  services: string;
  calendar_preference: string;
  calendar_email: string;
  timezone: string;
  decline_types?: string;
};

function isValid(p: Partial<Payload>): p is Payload {
  if (!p.stripe_customer_id || typeof p.stripe_customer_id !== "string") return false;
  if (!p.business_name || !p.phone || !p.hours || !p.service_area) return false;
  if (!p.state || !p.zip || !p.services) return false;
  if (!p.calendar_preference || !p.calendar_email || !p.timezone) return false;
  if (!/^\d{5}$/.test(p.zip)) return false;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.calendar_email)) return false;
  return true;
}

export async function POST(req: Request) {
  const webhookUrl = process.env.MAKE_INTAKE_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error("MAKE_INTAKE_WEBHOOK_URL not configured");
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 });
  }

  let body: Partial<Payload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!isValid(body)) {
    return NextResponse.json({ error: "Missing or invalid fields" }, { status: 400 });
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Make webhook failed", res.status, text);
      return NextResponse.json(
        { error: "Upstream webhook failed", status: res.status },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Webhook fetch error", err);
    return NextResponse.json({ error: "Upstream unreachable" }, { status: 502 });
  }
}
