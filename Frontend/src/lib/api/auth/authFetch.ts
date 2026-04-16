import { auth } from "@/lib/firebase/client"

export async function authFetch(url: string, options: RequestInit = {}) {
  const user = auth.currentUser

  if (!user) {
    throw new Error("User not authenticated")
  }

  const token = await user.getIdToken()

  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  })

  // Helpful debug
  if (!res.ok) {
    const text = await res.text()
    console.error("API ERROR:", text)
    throw new Error(`Request failed: ${res.status}`)
  }

  return res
}