"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"

export function TTSInterface() {
  const [text, setText] = useState("")
  const [voice, setVoice] = useState("default")
  const [speed, setSpeed] = useState([1])
  const [pitch, setPitch] = useState([1])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [result, setResult] = useState<any>(null)

  const handleConvert = async () => {
    if (!text.trim()) {
      setError("Please enter text to convert")
      return
    }

    setError("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/tts/convert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          voice,
          speed: speed[0],
          pitch: pitch[0],
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.message || "Conversion failed")
        return
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      setError("An error occurred during conversion")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Text-to-Speech Converter</CardTitle>
          <CardDescription>Convert your text to speech with custom voice settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">{error}</div>}

          <div className="space-y-2">
            <Label htmlFor="text">Text to Convert</Label>
            <Textarea
              id="text"
              placeholder="Enter text here (max 5000 characters)..."
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, 5000))}
              disabled={isLoading}
              className="min-h-32"
            />
            <p className="text-xs text-muted-foreground">{text.length}/5000 characters</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="voice">Voice</Label>
              <Select value={voice} onValueChange={setVoice} disabled={isLoading}>
                <SelectTrigger id="voice">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="neutral">Neutral</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Speed: {speed[0].toFixed(1)}x</Label>
            <Slider
              value={speed}
              onValueChange={setSpeed}
              min={0.5}
              max={2}
              step={0.1}
              disabled={isLoading}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label>Pitch: {pitch[0].toFixed(1)}</Label>
            <Slider
              value={pitch}
              onValueChange={setPitch}
              min={0.5}
              max={2}
              step={0.1}
              disabled={isLoading}
              className="w-full"
            />
          </div>

          <Button onClick={handleConvert} disabled={isLoading} className="w-full">
            {isLoading ? "Converting..." : "Convert to Speech"}
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <CardTitle>Conversion Result</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Original Text:</p>
              <p className="text-sm text-muted-foreground">{result.text}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium">Voice</p>
                <p className="text-muted-foreground">{result.voice}</p>
              </div>
              <div>
                <p className="font-medium">Speed</p>
                <p className="text-muted-foreground">{result.speed}x</p>
              </div>
              <div>
                <p className="font-medium">Pitch</p>
                <p className="text-muted-foreground">{result.pitch}</p>
              </div>
              <div>
                <p className="font-medium">Converted</p>
                <p className="text-muted-foreground">{new Date(result.timestamp).toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
