import type { Metadata } from "next";
import Link from "next/link";
import { getAuthUserFromCookies } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  title: "Startup Store",
  description: "Small startup ecommerce MVP built with Next.js and Prisma"
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getAuthUserFromCookies();

  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container header-content">
            <Link href="/" className="logo">
              Startup Store
            </Link>
            <nav className="nav-links">
              <Link href="/products">Products</Link>
              <Link href="/cart">Cart</Link>
              <Link href="/support">Support</Link>
              {user ? (
                <>
                  <Link href="/profile">Profile</Link>
                  <Link href="/orders">Orders</Link>
                  {user.role === "ADMIN" && <Link href="/admin">Admin</Link>}
                </>
              ) : (
                <>
                  <Link href="/login">Login</Link>
                  <Link href="/register">Register</Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main className="container page-content">{children}</main>
      </body>
    </html>
  );
}