import { auth } from "@/auth";

export default auth((request) => {
  const pathname = request.nextUrl.pathname;
  const isAuthenticated = Boolean(request.auth?.user);
  const protectedRoutes = ["/account", "/orders", "/checkout"];
  const adminRoutes = ["/admin", "/dashboard"];

  if (protectedRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`)) && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return Response.redirect(loginUrl);
  }

  if (adminRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))) {
    if (!isAuthenticated) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return Response.redirect(loginUrl);
    }
    if (request.auth?.user.role !== "ADMIN") {
      return Response.redirect(new URL("/account", request.url));
    }
  }

  return undefined;
});

export const config = {
  matcher: ["/account/:path*", "/orders/:path*", "/checkout/:path*", "/admin/:path*", "/dashboard/:path*"],
};
