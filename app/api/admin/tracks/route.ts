import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { requireUser } from "@/lib/auth";
import { adminSupabase } from "@/lib/supabase";
export const runtime = "nodejs";
export async function POST(req: NextRequest) {
  const user=await requireUser(req); if(!user) return NextResponse.json({error:"請先登入"},{status:401});
  let path="";
  try {
    const form=await req.formData(); const file=form.get("file"); const title=form.get("title"); const lyrics=form.get("lyrics"); const albumId=form.get("albumId");
    if(!(file instanceof File)||typeof title!=="string"||!title.trim()) return NextResponse.json({error:"請提供歌曲名稱與音訊檔案"},{status:400});
    if(file.size>50*1024*1024) return NextResponse.json({error:"單檔上限為 50 MB"},{status:413});
    if(!file.type.startsWith("audio/")) return NextResponse.json({error:"僅接受音訊檔案"},{status:400});
    const sb=adminSupabase(); path=`${user.id}/${randomUUID()}-${file.name.replace(/[^\w.\-]/g,"_")}`;
    const {error:uploadError}=await sb.storage.from("private-audio").upload(path,file,{contentType:file.type,upsert:false});
    if(uploadError) throw uploadError;
    const {data,error}=await sb.from("tracks").insert({user_id:user.id,album_id:typeof albumId==="string"&&albumId?albumId:null,title:title.trim(),lyrics:typeof lyrics==="string"?lyrics:null,storage_path:path}).select("id,title").single();
    if(error) { await sb.storage.from("private-audio").remove([path]); throw error; }
    return NextResponse.json({track:data});
  } catch(e) { if(path) { try { await adminSupabase().storage.from("private-audio").remove([path]); } catch {} } return NextResponse.json({error:e instanceof Error?e.message:"音樂上傳失敗"},{status:500}); }
}
