export function mapAuthError(e: any) {
  const code = e?.code as string | undefined

  if (code === "auth/account-exists-with-different-credential") {
    return "This email is already registered using a different sign in method. Please sign in using the original method."
  }
  if (code === "auth/popup-blocked") return "Popup was blocked by the browser. Please allow popups and try again."
  if (code === "auth/popup-closed-by-user") return "Sign in was cancelled."
  if (code === "auth/network-request-failed") return "Network error. Please try again."
  if (code === "auth/unauthorized-domain") return "This domain is not allowed in Firebase Authentication settings."

  return e?.message || "Authentication failed. Please try again."
}
