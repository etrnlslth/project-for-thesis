import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validators";
import { setAuthCookie, signAuthToken } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = registerSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration payload" }, { status: 400 });
  }

  const { fullName, email, password } = parsed.data;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      role: "CUSTOMER"
    },
    select: {
      id: true,
      email: true,
      fullName: true,
      role: true
    }
  });

  const token = signAuthToken({ userId: user.id, role: user.role });
  const response = NextResponse.json({ user }, { status: 201 });
  setAuthCookie(response, token);
  return response;
}