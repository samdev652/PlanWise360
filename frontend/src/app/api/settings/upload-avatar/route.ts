import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const res = await fetchFromDjango("/settings/upload-avatar/", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}