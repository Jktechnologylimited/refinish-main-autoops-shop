// src/app/api/products/route.ts
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get("category")
  const search = searchParams.get("search")
  const featured = searchParams.get("featured")
  const limit = Number(searchParams.get("limit") || 50)

  const where: any = { isActive: true }
  if (category) where.category = category
  if (featured === "true") where.isFeatured = true
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { description: { contains: search, mode: "insensitive" } },
    ]
  }

  const products = await prisma.product.findMany({
    where,
    orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
    take: limit,
    select: {
      id: true, name: true, slug: true, description: true,
      price: true, comparePrice: true, stock: true,
      category: true, images: true, isFeatured: true,
    },
  })

  return NextResponse.json({ success: true, data: products })
}
