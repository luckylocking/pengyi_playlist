import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { adminSupabase } from "@/lib/supabase";
export async function POST(req: NextRequest) {
  const user=await requireUser(req); if(!user) return NextResponse.json({error:"請先登入"},{status:401});
  try {
    const {title,artist}=await req.json(); if(typeof title!=="string"||!title.trim()) return NextResponse.json({error:"請輸入專輯名稱"},{status:400});
    const {data,error}=await adminSupabase().from("albums").insert({user_id:user.id,title:title.trim(),artist:typeof artist==="string"?artist.trim():null}).select("id,title,artist").single();
    if(error) throw error; return NextResponse.json({album:data});
  } catch(e) { return NextResponse.json({error:e instanceof Error?e.message:"建立專輯失敗"},{status:500}); }
}
