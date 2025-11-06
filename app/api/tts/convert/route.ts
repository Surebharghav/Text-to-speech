import { type NextRequest, NextResponse } from "next/server"
import { generateText } from "ai"
import { cookies } from "next/headers"

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"

export async function POST(request: NextRequest) {
  try {
    // Get auth token
    const cookieStore = await cookies()
    const token = cookieStore.get("auth-token")?.value

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 })
    }

    const { text, voice = "default", speed = 1, pitch = 1 } = await request.json()

    // Validate input
    if (!text || text.length === 0 || text.length > 5000) {
      return NextResponse.json({ message: "Invalid text length (1-5000 characters)" }, { status: 400 })
    }

    // Call backend to save conversion history
    const historyResponse = await fetch(`${BACKEND_URL}/api/tts/convert`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text, voice, speed, pitch }),
    })

    if (!historyResponse.ok) {
      return NextResponse.json({ message: "Failed to save conversion" }, { status: 500 })
    }

    // Generate audio using AI SDK
    const audioPrompt = `Generate a text-to-speech audio description for: "${text}". Voice: ${voice}, Speed: ${speed}x, Pitch: ${pitch}`

    const { text: audioDescription } = await generateText({
      model: "openai/gpt-4-mini",
      prompt: audioPrompt,
      maxTokens: 100,
    })

    // In production, you would use a real TTS service like:
    // - Google Cloud Text-to-Speech
    // - AWS Polly
    // - Azure Speech Services
    // - ElevenLabs API
    // For now, we return metadata about the conversion

    return NextResponse.json(
      {
        message: "Conversion successful",
        text,
        voice,
        speed,
        pitch,
        audioDescription,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    )
  } catch (error) {
    console.error("TTS conversion error:", error)
    return NextResponse.json({ message: "Conversion failed", error: String(error) }, { status: 500 })
  }
}
