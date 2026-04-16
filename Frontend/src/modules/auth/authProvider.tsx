"use client";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase/client";
import { fetchMe, UserProfile } from "@/lib/api/auth/authService";

type AuthState = {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<UserProfile | null>;
  hasPermission: (permission: string) => boolean;
};

const AuthContext = createContext<AuthState | null>(null);

const USING_AUTH_EMULATOR =
  process.env.NEXT_PUBLIC_USE_AUTH_EMULATOR === "true";

const SOCIAL_PROVIDERS = ["facebook.com", "google.com"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const hasPermission = (permission: string) => {
    return profile?.permissions?.includes(permission) ?? false;
  };

  async function refreshProfile(): Promise<UserProfile | null> {
    if (!auth.currentUser) {
      setProfile(null);
      return null;
    }

    await auth.currentUser.reload();

    if (!USING_AUTH_EMULATOR) {
      const isSocialLogin = auth.currentUser.providerData.some((p) =>
        SOCIAL_PROVIDERS.includes(p.providerId)
      );

      if (!isSocialLogin && !auth.currentUser.emailVerified) {
        setProfile(null);
        return null;
      }
    }

    if (USING_AUTH_EMULATOR) {
      const mockProfile: UserProfile = {
        user_id: "usr_emulator",
        firebase_uid: auth.currentUser.uid,
        email: auth.currentUser.email || "",
        full_name: auth.currentUser.displayName || "",
        roles: ["Customer"],
        permissions: ["booking.view"],
        photo_url: "",
        is_suspended: false,
      };
      setProfile(mockProfile);
      return mockProfile;
    }

    const idToken = await auth.currentUser.getIdToken(true);
    console.log("FIREBASE TOKEN:", idToken);

    try {
      const me = await fetchMe(idToken);
      console.log("ME SUCCESS:", me);
      setProfile(me);
      return me;
    } catch (err) {
      console.error("FETCH ME FAILED:", err);
      setProfile(null);
      return null;
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      try {
        if (!u) {
          setProfile(null);
          setLoading(false);
          return;
        }
        const me = await refreshProfile();
        if (me) {
          console.log("User logged in:", me.email);
        }
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  const value = useMemo(
    () => ({
      firebaseUser,
      profile,
      loading,
      refreshProfile,
      hasPermission,
    }),
    [firebaseUser, profile, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}