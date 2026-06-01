import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request, { params }: { params: Promise<{ id: string, action: string }> }) {
    const resolvedParams = await params;
  try {
    const res = await fetchFromDjango(`/goals/${resolvedParams.id}/${resolvedParams.action}/`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string, action: string }> }) {
    const resolvedParams = await params;
  try {
    const body = await request.json();
    const res = await fetchFromDjango(`/goals/${resolvedParams.id}/${resolvedParams.action}/`, {
      method: "POST",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
