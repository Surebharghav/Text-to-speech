import { cookies } from "next/headers"

export async function getAuthToken() {
  const cookieStore = await cookies()
  return cookieStore.get("auth-token")?.value
}

export async function isAuthenticated() {
  const token = await getAuthToken()
  return !!token
}

export async function logout() {
  const response = await fetch("/api/auth/logout", {
    method: "POST",
  })
  return response.ok
}
