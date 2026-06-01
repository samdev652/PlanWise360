import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const res = await fetchFromDjango(`/notifications/${resolvedParams.id}/read/`, {
      method: "PATCH",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}