import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const res = await fetchFromDjango(`/tasks/${resolvedParams.id}/`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const body = await request.json();
    const res = await fetchFromDjango(`/tasks/${resolvedParams.id}/`, {
      method: "PUT",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const body = await request.json();
    const res = await fetchFromDjango(`/tasks/${resolvedParams.id}/`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const resolvedParams = await params;
  try {
    const res = await fetchFromDjango(`/tasks/${resolvedParams.id}/`, {
      method: "DELETE",
    });
    // DRF DELETE returns 204 No Content
    if (res.status === 204) {
      return NextResponse.json({ status: "success" }, { status: 200 });
    }
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
