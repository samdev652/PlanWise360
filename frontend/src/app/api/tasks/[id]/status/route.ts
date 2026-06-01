import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const body = await request.json();
    const res = await fetchFromDjango(`/tasks/${resolvedParams.id}/status/`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
