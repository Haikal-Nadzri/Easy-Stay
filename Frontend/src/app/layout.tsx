import type { Metadata } from "next"
import { AuthProvider } from "@/modules/auth/authProvider"
import { NotificationProvider } from "@/modules/ui/notificationProvider"
import { DM_Sans } from "next/font/google"
import localFont from "next/font/local"
import "./globals.css"

const canela = localFont({
  src: [
    {
      path: "../../public/fonts/canela/Canela-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/fonts/canela/Canela-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/canela/Canela-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-canela",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dm-sans",
})

export const metadata = {
  title: "Ilham Penarek Homestay",
  description: "Official booking website for Ilham Penarek Homestay",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${canela.variable}`} suppressHydrationWarning>
      <body>
        <AuthProvider>
          <NotificationProvider>
            {children}
          </NotificationProvider>
        </AuthProvider>

      </body>
    </html>
  )
}
