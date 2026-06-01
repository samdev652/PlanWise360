import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function DELETE() {
  try {
    const res = await fetchFromDjango("/settings/delete-account/", {
      method: "DELETE",
    });

    if (res.status === 204) {
      return NextResponse.json({ status: "success", message: "Account deleted successfully" });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ status: "error", message: "Internal server error" }, { status: 500 });
  }
}