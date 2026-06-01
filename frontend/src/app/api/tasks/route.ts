import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const queryString = searchParams.toString();
    const endpoint = `/tasks/${queryString ? `?${queryString}` : ""}`;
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
    const res = await fetchFromDjango("/tasks/", {
      method: "POST",
      body: JSON.stringify(body),
    });
    
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error("Non-JSON response from Django:", text.substring(0, 500));
      return NextResponse.json({ status: "error", message: "Invalid response from backend server" }, { status: 500 });
    }
    
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    console.error("POST /api/tasks error in Next:", error);
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
