import type { Session } from "@supabase/supabase-js"
import { useEffect, useState } from "react"
import { LoginPage } from "./features/LoginPage";
import { HomePage } from "./features/HomePage";
import { supabase } from "./lib/supabase";

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) return null;
  return session ? <HomePage token={session.access_token} /> : <LoginPage />;
}