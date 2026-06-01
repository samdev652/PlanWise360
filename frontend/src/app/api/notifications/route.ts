import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const endpoint = `/notifications/${queryString ? `?${queryString}` : ""}`;
    const res = await fetchFromDjango(endpoint);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}