import { NextResponse } from "next/server";
import { createAuditRecord } from "@/lib/reports";
import { createAuditRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const parsed = createAuditRequestSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid audit payload.",
          issues: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const audit = await createAuditRecord(parsed.data.input);

    return NextResponse.json(audit, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create audit.",
      },
      { status: 500 },
    );
  }
}
