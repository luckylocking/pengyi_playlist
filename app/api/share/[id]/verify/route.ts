import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminSupabase } from "@/lib/supabase";
import { makeShareToken } from "@/lib/share-token";
export async function POST(req: NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    const {id}=await params; const {password}=await req.json();
    if(typeof password!=="string") return NextResponse.json({error:"請輸入密碼"},{status:400});
    const sb=adminSupabase(); const {data,error}=await sb.from("playlists").select("id,password_hash").eq("id",id).eq("is_private",true).single();
    if(error||!data) return NextResponse.json({error:"找不到此播放清單"},{status:404});
    const ok=await bcrypt.compare(password,data.password_hash); if(!ok) return NextResponse.json({error:"密碼不正確"},{status:403});
    const token=await makeShareToken(id); const res=NextResponse.json({ok:true});
    res.cookies.set(`playlist_${id}`,token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:`/api/share/${id}`,maxAge:60*60*12});
    return res;
  } catch { return NextResponse.json({error:"驗證服務暫時無法使用"},{status:500}); }
}
