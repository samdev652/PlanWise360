import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const res = await fetchFromDjango(`/reminders/${resolvedParams.id}/`, {
      method: "DELETE",
    });
    if (res.status === 204) {
      return NextResponse.json({ status: "success" }, { status: 200 });
    }
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
