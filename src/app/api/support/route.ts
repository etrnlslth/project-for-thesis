import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserFromRequest } from "@/lib/auth";
import { supportSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const [body, user] = await Promise.all([request.json(), getAuthUserFromRequest(request)]);
  const parsed = supportSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid support form payload" }, { status: 400 });
  }

  const message = await prisma.supportMessage.create({
    data: {
      ...parsed.data,
      userId: user?.id
    }
  });

  return NextResponse.json({ message }, { status: 201 });
}