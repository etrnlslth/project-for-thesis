import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/validators";
import { getAuthUserFromRequest } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const includeInactive = searchParams.get("includeInactive") === "1";
  const user = includeInactive ? await getAuthUserFromRequest(request) : null;
  const canSeeInactive = includeInactive && user?.role === "ADMIN";

  const products = await prisma.product.findMany({
    where: {
      ...(canSeeInactive ? {} : { isActive: true }),
      name: { contains: query },
      ...(category ? { category: { slug: category } } : {})
    },
    include: { category: true },
    orderBy: { createdAt: "desc" }
  });

  return NextResponse.json({ products });
}

export async function POST(request: NextRequest) {
  const user = await getAuthUserFromRequest(request);
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid product payload" }, { status: 400 });
  }

  const created = await prisma.product.create({
    data: {
      ...parsed.data,
      imageUrl: parsed.data.imageUrl || null
    },
    include: { category: true }
  });

  return NextResponse.json({ product: created }, { status: 201 });
}