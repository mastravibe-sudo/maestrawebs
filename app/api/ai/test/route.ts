import { NextResponse } from "next/server";
import { groqChat } from "@/lib/ai/groq";

export async function GET() {
  try {
    const reply = await groqChat([{ role: "user", content: "Say hello in one short sentence." }]);
    return NextResponse.json({ reply });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Failed" }, { status: 500 });
  }
}