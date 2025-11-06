"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

interface Conversion {
  _id: string
  text: string
  voice: string
  speed: number
  pitch: number
  createdAt: string
}

export function ConversionHistory() {
  const [conversions, setConversions] = useState<Conversion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    try {
      setIsLoading(true)
      const response = await fetch("/api/tts/history")

      if (!response.ok) {
        setError("Failed to fetch history")
        return
      }

      const data = await response.json()
      setConversions(data)
    } catch (err) {
      setError("An error occurred while fetching history")
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading history...</div>
  }

  if (error) {
    return <div className="p-4 bg-destructive/10 text-destructive rounded-md">{error}</div>
  }

  if (conversions.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Conversion History</CardTitle>
          <CardDescription>No conversions yet. Start by converting some text!</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Conversion History</h2>
        <Button variant="outline" onClick={fetchHistory}>
          Refresh
        </Button>
      </div>

      <div className="grid gap-4">
        {conversions.map((conversion) => (
          <Card key={conversion._id}>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Text</p>
                  <p className="text-sm line-clamp-2">{conversion.text}</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Voice</p>
                    <Badge variant="secondary">{conversion.voice}</Badge>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Speed</p>
                    <p className="text-sm">{conversion.speed}x</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Pitch</p>
                    <p className="text-sm">{conversion.pitch}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Date</p>
                    <p className="text-sm">{new Date(conversion.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
