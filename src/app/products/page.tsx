import ProductCard from "@/components/ProductCard";
import { prisma } from "@/lib/prisma";

type Props = {
  searchParams: {
    q?: string;
    category?: string;
  };
};

export default async function ProductsPage({ searchParams }: Props) {
  const query = (searchParams.q || "").trim();
  const category = (searchParams.category || "").trim();

  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: {
        isActive: true,
        name: { contains: query },
        ...(category ? { category: { slug: category } } : {})
      },
      include: { category: true },
      orderBy: { createdAt: "desc" }
    })
  ]);

  return (
    <div className="grid">
      <h1>Product Catalog</h1>

      <form className="panel" action="/products" method="get">
        <div className="row">
          <div style={{ flex: 1 }}>
            <label htmlFor="q">Search</label>
            <input id="q" name="q" defaultValue={query} placeholder="Search by product name" />
          </div>
          <div style={{ minWidth: 200 }}>
            <label htmlFor="category">Category</label>
            <select id="category" name="category" defaultValue={category}>
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ alignSelf: "end" }}>
            <button type="submit">Apply</button>
          </div>
        </div>
      </form>

      <div className="grid product-grid">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}