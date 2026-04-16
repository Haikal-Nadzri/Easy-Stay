import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "./client";

export async function sendResetEmail(email: string) {
  return sendPasswordResetEmail(auth, email, {
    url: `${process.env.NEXT_PUBLIC_APP_URL}/signin`,
  });
}
