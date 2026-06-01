import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  try {
    const res = await fetchFromDjango(`/collaboration/workspaces/${resolvedParams.id}/`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  try {
    const body = await request.json();
    const action = body.action;

    if (!action) {
      return NextResponse.json({ status: "error", message: "Action is required." }, { status: 400 });
    }

    const actionMap: Record<string, string> = {
      add_member: "add_member",
      add_task: "add_task",
    };

    const endpointSuffix = actionMap[action];
    if (!endpointSuffix) {
      return NextResponse.json({ status: "error", message: "Unsupported action." }, { status: 400 });
    }

    const res = await fetchFromDjango(`/collaboration/workspaces/${resolvedParams.id}/${endpointSuffix}/`, {
      method: "POST",
      body: JSON.stringify(body),
    });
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
    const res = await fetchFromDjango(`/collaboration/workspaces/${resolvedParams.id}/`, {
      method: "PUT",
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
    const res = await fetchFromDjango(`/collaboration/workspaces/${resolvedParams.id}/`, {
      method: "DELETE",
    });
    if (res.status === 204) {
      return NextResponse.json({ status: "success" });
    }
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}
