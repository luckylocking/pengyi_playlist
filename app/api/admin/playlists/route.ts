import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireUser } from "@/lib/auth";
import { adminSupabase } from "@/lib/supabase";
export async function POST(req: NextRequest) {
  const user=await requireUser(req); if(!user) return NextResponse.json({error:"請先登入"},{status:401});
  try {
    const {title,password}=await req.json();
    if(typeof title!=="string"||!title.trim()||typeof password!=="string"||password.length<6) return NextResponse.json({error:"請輸入名稱，分享密碼至少 6 個字元"},{status:400});
    const sb=adminSupabase(); const hash=await bcrypt.hash(password,12);
    const {data:playlist,error}=await sb.from("playlists").insert({user_id:user.id,title:title.trim(),password_hash:hash,is_private:true}).select("id,title").single();
    if(error) throw error;
    const {data:tracks,error:trackError}=await sb.from("tracks").select("id").eq("user_id",user.id);
    if(trackError) throw trackError;
    if(tracks?.length) {
      const rows=tracks.map((t,index)=>({playlist_id:playlist.id,track_id:t.id,position:index}));
      const {error:linkError}=await sb.from("playlist_tracks").insert(rows);
      if(linkError) throw linkError;
    }
    const base=(process.env.NEXT_PUBLIC_SITE_URL||"").replace(/\/$/,"");
    return NextResponse.json({playlist,shareUrl:`${base}/share/${playlist.id}`,trackCount:tracks?.length||0});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"建立播放清單失敗"},{status:500}); }
}
