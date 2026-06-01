import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function PATCH() {
  try {
    const res = await fetchFromDjango("/notifications/read-all/", {
      method: "PATCH",
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}