import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { fetchFromDjango } from "@/lib/django";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get("refreshToken")?.value;
    const response = NextResponse.json({ status: "success", message: "Logged out successfully" });

    if (refreshToken) {
      // Send refresh token to Django blacklist
      await fetchFromDjango("/auth/logout/", {
        method: "POST",
        body: JSON.stringify({ refresh: refreshToken }),
      });
    }

    // Clear cookies
    response.cookies.set("accessToken", "", { path: "/", maxAge: 0 });
    response.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
    response.cookies.set("authSession", "", { path: "/", maxAge: 0 });

    return response;
  } catch (error) {
    return NextResponse.json(
      { status: "error", message: "Internal server error" },
      { status: 500 }
    );
  }
}
