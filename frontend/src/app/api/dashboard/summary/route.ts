import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET() {
  try {
    const res = await fetchFromDjango("/dashboard/summary/");
    if (!res.ok) {
      return NextResponse.json(
        { status: "error", message: "Failed to fetch dashboard summary" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { status: "error", message: "Internal server error" },
      { status: 500 }
    );
  }
}
