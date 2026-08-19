import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { updateHolidaySchema } from "@/lib/validations";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const json = await request.json();
  const parsed = updateHolidaySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const holiday = await prisma.holiday.update({
    where: { id },
    data: parsed.data,
  });

  return NextResponse.json({ holiday });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await prisma.holiday.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
