"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { User as FirebaseUser } from "firebase/auth";
import type { UserRole } from "./types";

export type PremiumPlan = "free" | "ultra" | "ultra-pro";

interface AccountAccess {
  role: UserRole;
  premiumPlan: PremiumPlan;
  premiumUntil: string | null;
}

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  authLoading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signOut: () => Promise<void>;
  userId: string | null;
  userName: string;
  userEmail: string | null;
  userPhotoUrl: string | null;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  premiumPlan: PremiumPlan;
  premiumUntil: string | null;
  setPremiumAccess: (plan: PremiumPlan, until: string | null) => void;
  isPremium: boolean;
  isAdmin: boolean;
  isAuthor: boolean;
  isGuest: boolean;
  isLoggedIn: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  firebaseUser: null,
  authLoading: true,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => {},
  signUpWithEmail: async () => {},
  signOut: async () => {},
  userId: null,
  userName: "Guest",
  userEmail: null,
  userPhotoUrl: null,
  userRole: "guest",
  setUserRole: () => {},
  premiumPlan: "free",
  premiumUntil: null,
  setPremiumAccess: () => {},
  isPremium: false,
  isAdmin: false,
  isAuthor: false,
  isGuest: true,
  isLoggedIn: false,
});

/** Fetch role from server API — works even if client Firestore is blocked */
async function fetchRoleFromServer(user: FirebaseUser): Promise<AccountAccess> {
  try {
    const res = await fetch("/api/auth/check-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email,
        uid: user.uid,
        name: user.displayName,
        avatar: user.photoURL,
      }),
    });
    if (!res.ok) return { role: "guest", premiumPlan: "free", premiumUntil: null };
    const data = await res.json();
    return {
      role: (data.role as UserRole) || "guest",
      premiumPlan: data.premiumPlan === "ultra" || data.premiumPlan === "ultra-pro" ? data.premiumPlan : "free",
      premiumUntil: typeof data.premiumUntil === "string" ? data.premiumUntil : null,
    };
  } catch {
    return { role: "guest", premiumPlan: "free", premiumUntil: null };
  }
}

async function subscribeAccountByDefault(user: FirebaseUser) {
  if (!user.email) return;
  try {
    const token = await user.getIdToken();
    await fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "account" }),
    });
  } catch {
    // Subscription must not block sign-in; it will be retried on the next session.
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userRole, setUserRole] = useState<UserRole>("guest");
  const [premiumPlan, setPremiumPlan] = useState<PremiumPlan>("free");
  const [premiumUntil, setPremiumUntil] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribe = () => {};
    const init = async () => {
      try {
        const { auth, isFirebaseConfigured } = await import("./firebase");
        if (!isFirebaseConfigured) {
          setAuthLoading(false);
          return;
        }
        const { onAuthStateChanged, getRedirectResult } = await import("firebase/auth");
        // Complete a pending signInWithRedirect round-trip, if any (popup fallback)
        getRedirectResult(auth).catch(() => { /* no pending redirect */ });
        unsubscribe = onAuthStateChanged(auth, (user) => {
          setFirebaseUser(user);
          if (user) {
            // Use server API to resolve role — avoids all client Firestore issues
            fetchRoleFromServer(user).then((account) => {
              setUserRole(account.role);
              setPremiumPlan(account.premiumPlan);
              setPremiumUntil(account.premiumUntil);
              setAuthLoading(false);
            });
            void subscribeAccountByDefault(user);
          } else {
            setUserRole("guest");
            setPremiumPlan("free");
            setPremiumUntil(null);
            setAuthLoading(false);
          }
        });
      } catch {
        setAuthLoading(false);
      }
    };
    init();
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { auth, isFirebaseConfigured } = await import("./firebase");
    if (!isFirebaseConfigured) throw new Error("Sign-in is temporarily unavailable.");
    const { GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await import("firebase/auth");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    // In-app browsers (WhatsApp/Instagram/FB) block OAuth popups outright —
    // go straight to the redirect flow there.
    const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
    const inApp = /WhatsApp|Instagram|FBAN|FBAV|FB_IAB|Line\/|wv\)/i.test(ua);
    if (inApp) {
      await signInWithRedirect(auth, provider);
      return;
    }
    try {
      await signInWithPopup(auth, provider);
      // onAuthStateChanged fires and resolves role via server API
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/popup-closed-by-user") return; // user changed their mind
      // Popup blocked or environment can't host one — same sign-in via redirect
      if (["auth/popup-blocked", "auth/cancelled-popup-request", "auth/operation-not-supported-in-this-environment", "auth/internal-error"].includes(code)) {
        await signInWithRedirect(auth, provider);
        return;
      }
      if (code === "auth/operation-not-allowed") {
        throw new Error("Google sign-in isn't enabled yet — use email meanwhile.");
      }
      if (code === "auth/unauthorized-domain") {
        throw new Error("This domain isn't authorised for sign-in yet.");
      }
      throw new Error((err as Error).message || "Google sign-in failed.");
    }
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    try {
      const { auth, isFirebaseConfigured } = await import("./firebase");
      if (!isFirebaseConfigured) throw new Error("Firebase not configured");
      const { signInWithEmailAndPassword } = await import("firebase/auth");
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/wrong-password" || code === "auth/invalid-credential") {
        throw new Error("Incorrect password. Please try again.");
      } else if (code === "auth/user-not-found") {
        throw new Error("No account found with this email.");
      } else if (code === "auth/operation-not-allowed") {
        throw new Error("Email/password sign-in is not enabled yet.");
      } else if (code === "auth/invalid-email") {
        throw new Error("Invalid email address.");
      } else if (code === "auth/too-many-requests") {
        throw new Error("Too many attempts. Please try again later.");
      }
      throw new Error((err as Error).message || "Sign in failed.");
    }
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, displayName: string) => {
    try {
      const { auth, isFirebaseConfigured } = await import("./firebase");
      if (!isFirebaseConfigured) throw new Error("Firebase not configured");
      const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "auth/email-already-in-use") {
        throw new Error("An account with this email already exists.");
      } else if (code === "auth/operation-not-allowed") {
        throw new Error("Email/password account creation is not enabled yet.");
      } else if (code === "auth/weak-password") {
        throw new Error("Password must be at least 6 characters.");
      } else if (code === "auth/invalid-email") {
        throw new Error("Invalid email address.");
      }
      throw new Error((err as Error).message || "Sign up failed.");
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      const { auth } = await import("./firebase");
      const { signOut: fbSignOut } = await import("firebase/auth");
      await fbSignOut(auth);
      setUserRole("guest");
      setPremiumPlan("free");
      setPremiumUntil(null);
    } catch {}
  }, []);

  const isLoggedIn = firebaseUser !== null;

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        authLoading,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        signOut,
        userId: firebaseUser?.uid ?? null,
        userName: firebaseUser?.displayName || "Guest",
        userEmail: firebaseUser?.email ?? null,
        userPhotoUrl: firebaseUser?.photoURL ?? null,
        userRole,
        setUserRole,
        premiumPlan,
        premiumUntil,
        setPremiumAccess: (plan, until) => {
          setPremiumPlan(plan);
          setPremiumUntil(until);
        },
        isPremium: premiumPlan !== "free" && (!premiumUntil || new Date(premiumUntil).getTime() > Date.now()),
        isAdmin: userRole === "admin",
        isAuthor: userRole === "author",
        isGuest: !isLoggedIn && userRole === "guest",
        isLoggedIn,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
