import { NextRequest } from "next/server";
import { publicSupabase } from "@/lib/supabase";

export async function requireUser(req: NextRequest) {
  const header = req.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;
  try {
    const sb = publicSupabase();
    const { data, error } = await sb.auth.getUser(token);
    if (error || !data.user) return null;
    return data.user;
  } catch {
    return null;
  }
}
