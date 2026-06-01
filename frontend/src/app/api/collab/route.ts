import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const endpoint = `/collaboration/workspaces/${queryString ? `?${queryString}` : ""}`;
    const res = await fetchFromDjango(endpoint);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const res = await fetchFromDjango("/collaboration/workspaces/", {
      method: "POST",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
