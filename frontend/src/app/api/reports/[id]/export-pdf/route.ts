import { NextResponse } from "next/server";
import { fetchFromDjango } from "@/lib/django";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const res = await fetchFromDjango(`/reports/${resolvedParams.id}/export-pdf/`);

    const contentType = res.headers.get("content-type") || "";

    if (contentType.includes("application/pdf")) {
      const pdfBytes = await res.arrayBuffer();
      return new Response(pdfBytes, {
        status: res.status,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="report_${resolvedParams.id}.pdf"`,
        },
      });
    }

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ error: "Failed to export PDF" }, { status: 500 });
  }
}
