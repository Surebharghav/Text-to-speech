import { type NextRequest, NextResponse } from "next/server"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Validate input
    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 })
    }

    // Call Express backend
    const response = await fetch(`${BACKEND_URL}/api/auth/signin`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status })
    }

    // Create response with token in cookie
    const res = NextResponse.json(data, { status: 200 })
    res.cookies.set("auth-token", data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    const token = data.token
    const user = data.user

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    })

    // Store in localStorage on client
    if (typeof window !== "undefined") {
      localStorage.setItem("user", JSON.stringify(data.user))
      localStorage.setItem("auth-token", data.token)
    }

    return res
  } catch (error) {
    console.error("Sign in error:", error)
    return NextResponse.json({ message: "An error occurred during sign in" }, { status: 500 })
  }
}
