import { NextResponse } from "next/server";
import { addToWaitlist, getWaitlistCount } from "@/lib/waitlist";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const count = await getWaitlistCount();
    return NextResponse.json({ count });
  } catch (error) {
    console.error("Failed to read waitlist count", error);
    return NextResponse.json(
      { error: "Could not load waitlist count" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === "string" ? body.email.trim() : "";

    if (!email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email" },
        { status: 400 },
      );
    }

    const { count, joinedAt } = await addToWaitlist(email);
    return NextResponse.json({ ok: true, count, joinedAt });
  } catch (error) {
    const code = (error as Error & { code?: string }).code;
    if (code === "DUPLICATE") {
      return NextResponse.json(
        { error: "You're already on the waitlist" },
        { status: 409 },
      );
    }

    console.error("Failed to add waitlist email", error);
    return NextResponse.json(
      { error: "Could not join the waitlist" },
      { status: 500 },
    );
  }
}
