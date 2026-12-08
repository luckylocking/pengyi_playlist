import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { adminSupabase } from "@/lib/supabase";
import { verifyShareToken } from "@/lib/share-token";
export async function GET(_req:NextRequest,{params}:{params:Promise<{id:string;trackId:string}>}) {
  try {
    const {id,trackId}=await params; const jar=await cookies(); const token=jar.get(`playlist_${id}`)?.value;
    if(!token||!await verifyShareToken(token,id)) return NextResponse.json({error:"未授權"},{status:401});
    const sb=adminSupabase();
    const {data:membership,error:me}=await sb.from("playlist_tracks").select("track_id").eq("playlist_id",id).eq("track_id",trackId).single();
    if(me||!membership) return NextResponse.json({error:"此歌曲不在分享清單中"},{status:403});
    const {data:track,error}=await sb.from("tracks").select("storage_path").eq("id",trackId).single();
    if(error||!track) return NextResponse.json({error:"找不到歌曲"},{status:404});
    const {data:link,error:signError}=await sb.storage.from("private-audio").createSignedUrl(track.storage_path,90);
    if(signError||!link) throw signError||new Error("無法產生播放連結");
    return NextResponse.redirect(link.signedUrl);
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"播放失敗"},{status:500}); }
}
