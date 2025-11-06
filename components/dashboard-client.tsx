"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TTSInterface } from "@/components/tts-interface"
import { ConversionHistory } from "@/components/conversion-history"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function DashboardClient() {
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Get user data from localStorage or session
        const userData = localStorage.getItem("user")
        if (userData) {
          setUser(JSON.parse(userData))
        }
      } catch (error) {
        console.error("Error fetching user data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserData()
  }, [])

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      localStorage.removeItem("user")
      localStorage.removeItem("auth-token")
      window.location.href = "/"
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      {/* User Info Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Welcome, {user?.name || "User"}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </CardHeader>
      </Card>

      {/* Main Content Tabs */}
      <Tabs defaultValue="converter" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="converter">Converter</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="converter" className="space-y-4">
          <TTSInterface />
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <ConversionHistory />
        </TabsContent>
      </Tabs>
    </div>
  )
}
