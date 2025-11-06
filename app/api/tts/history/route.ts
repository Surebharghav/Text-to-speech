import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

export async function GET(request: NextRequest) {
  try {
    // Get auth token
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    // Fetch conversion history from backend
    const response = await fetch(`${BACKEND_URL}/api/tts/history`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })

    if (!response.ok) {
      return NextResponse.json({ message: "Failed to fetch history" }, { status: 500 })
    }

    const history = await response.json()
    return NextResponse.json(history, { status: 200 })
  } catch (error) {
    console.error("History fetch error:", error)
    return NextResponse.json({ message: "Failed to fetch history", error: String(error) }, { status: 500 })
  }
}
