import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUserFromRequest } from "@/lib/auth";
import { checkoutSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const user = await getAuthUserFromRequest(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid checkout payload" }, { status: 400 });
  }

  const { items, ...shipping } = parsed.data;
  const productIds = items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true }
  });

  if (products.length !== productIds.length) {
    return NextResponse.json({ error: "One or more products are unavailable" }, { status: 400 });
  }

  const productMap = new Map(products.map((p) => [p.id, p]));
  let totalAmount = 0;

  for (const item of items) {
    const product = productMap.get(item.productId);
    if (!product) {
      return NextResponse.json({ error: "Invalid product" }, { status: 400 });
    }
    if (product.stock < item.quantity) {
      return NextResponse.json(
        { error: `Insufficient stock for ${product.name}` },
        { status: 400 }
      );
    }
    totalAmount += product.price * item.quantity;
  }

  const order = await prisma.$transaction(async (tx) => {
    const createdOrder = await tx.order.create({
      data: {
        userId: user.id,
        totalAmount,
        shippingName: shipping.shippingName,
        shippingEmail: shipping.shippingEmail,
        shippingPhone: shipping.shippingPhone,
        shippingStreet: shipping.shippingStreet,
        shippingCity: shipping.shippingCity,
        shippingState: shipping.shippingState,
        shippingZip: shipping.shippingZip,
        notes: shipping.notes || null,
        items: {
          create: items.map((item) => {
            const product = productMap.get(item.productId)!;
            return {
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: product.price
            };
          })
        }
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true }
            }
          }
        }
      }
    });

    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } }
      });
    }

    return createdOrder;
  });

  return NextResponse.json({ order }, { status: 201 });
}