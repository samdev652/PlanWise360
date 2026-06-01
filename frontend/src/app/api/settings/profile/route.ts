import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET() {
  try {
    const res = await fetchFromDjango("/auth/me/");
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const contentType = request.headers.get("content-type") || "";
    const body = contentType.includes("multipart/form-data")
      ? await request.formData()
      : await request.json();

    const res = await fetchFromDjango("/auth/me/update/", {
      method: "PUT",
      body,
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}