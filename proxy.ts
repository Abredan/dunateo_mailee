import { NextRequest, NextResponse } from "next/server"
import { betterFetch } from "@better-fetch/fetch"

const PUBLIC_PATHS = ["/", "/login", "/register", "/pricing", "/api/auth", "/api/stripe/webhooks", "/api/inngest"]

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  )
  if (isPublic) return NextResponse.next()

  const sessionUrl = new URL("/api/auth/get-session", request.url)
  const { data: session } = await betterFetch(sessionUrl.toString(), {
    headers: { cookie: request.headers.get("cookie") ?? "" },
  })

  if (!session) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
