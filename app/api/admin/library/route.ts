import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { adminSupabase } from "@/lib/supabase";
export const runtime = "nodejs";
export async function GET(req: NextRequest) {
  const user = await requireUser(req); if (!user) return NextResponse.json({error:"請先登入"},{status:401});
  try {
    const sb = adminSupabase();
    const [{data:albums,error:ae},{data:tracks,error:te}] = await Promise.all([
      sb.from("albums").select("id,title,artist").eq("user_id",user.id).order("created_at",{ascending:false}),
      sb.from("tracks").select("id,title,lyrics,album_id,albums(title,artist)").eq("user_id",user.id).order("created_at",{ascending:false})
    ]);
    if(ae||te) throw ae||te;
    return NextResponse.json({albums:albums||[],tracks:tracks||[]});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"讀取資料失敗"},{status:500}); }
}
