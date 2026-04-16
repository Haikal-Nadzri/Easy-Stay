import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  UserCredential,
} from "firebase/auth"
import { auth } from "@/lib/firebase/client"

const USE_REDIRECT = false

function isPopupBlocked(e: any) {
  return e?.code === "auth/popup-blocked" || e?.code === "auth/popup-closed-by-user"
}

export async function continueWithGoogle(): Promise<UserCredential | null> {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: "select_account" })

  if (USE_REDIRECT) {
    await signInWithRedirect(auth, provider)
    return null
  }

  try {
    return await signInWithPopup(auth, provider)
  } catch (e: any) {
    if (isPopupBlocked(e)) {
      await signInWithRedirect(auth, provider)
      return null
    }
    throw e
  }
}

export async function continueWithFacebook(): Promise<UserCredential | null> {
  const provider = new FacebookAuthProvider()

  if (USE_REDIRECT) {
    await signInWithRedirect(auth, provider)
    return null
  }

  try {
    return await signInWithPopup(auth, provider)
  } catch (e: any) {
    if (isPopupBlocked(e)) {
      await signInWithRedirect(auth, provider)
      return null
    }
    throw e
  }
}

export async function handleOAuthRedirectResult(): Promise<UserCredential | null> {
  if (!USE_REDIRECT) return null
  return getRedirectResult(auth)
}
