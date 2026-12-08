import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSupabase } from "@/lib/supabase";
import { verifyShareToken } from "@/lib/share-token";
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    const {id}=await params; const jar=await cookies(); const token=jar.get(`playlist_${id}`)?.value;
    if(!token||!await verifyShareToken(token,id)) return NextResponse.json({error:"請先輸入分享密碼"},{status:401});
    const sb=adminSupabase(); const {data:playlist,error:pe}=await sb.from("playlists").select("id,title").eq("id",id).eq("is_private",true).single();
    if(pe||!playlist) return NextResponse.json({error:"找不到此播放清單"},{status:404});
    const {data:tracks,error}=await sb.from("playlist_tracks").select("track_id,position,tracks(id,title,lyrics,albums(artist))").eq("playlist_id",id).order("position");
    if(error) throw error; return NextResponse.json({playlist,tracks:tracks||[]});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"讀取失敗"},{status:500}); }
}
