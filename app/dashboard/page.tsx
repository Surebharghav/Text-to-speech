import { redirect } from "next/navigation"
import { getAuthToken } from "@/lib/auth"
import { DashboardClient } from "@/components/dashboard-client"

export default async function DashboardPage() {
  const token = await getAuthToken()

  if (!token) {
    redirect("/")
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-secondary/10">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Manage your text-to-speech conversions</p>
        </div>
        <DashboardClient />
      </div>
    </main>
  )
}
