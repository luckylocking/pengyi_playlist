"use client";
import { use, useState } from "react";
import { LockKeyhole, Play, Music2 } from "lucide-react";
type Track = { track_id: string; position: number; tracks: { id: string; title: string; lyrics: string | null; albums?: { artist: string | null } | null } };
export default function SharedPlaylist({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [password,setPassword] = useState(""); const [unlocked,setUnlocked] = useState(false);
  const [tracks,setTracks] = useState<Track[]>([]); const [title,setTitle] = useState("PRIVATE PLAYLIST");
  const [error,setError] = useState(""); const [lyrics,setLyrics] = useState(""); const [current,setCurrent] = useState("");
  const [busy,setBusy] = useState(false);
  async function unlock(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const v = await fetch(`/api/share/${id}/verify`, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({password}) });
      const vd = await v.json(); if(!v.ok) throw new Error(vd.error || "驗證失敗");
      const r = await fetch(`/api/share/${id}/tracks`); const d = await r.json(); if(!r.ok) throw new Error(d.error || "讀取失敗");
      setTitle(d.playlist.title); setTracks(d.tracks); setUnlocked(true);
    } catch(e) { setError(e instanceof Error ? e.message : "驗證失敗"); }
    finally { setBusy(false); }
  }
  async function play(t: Track) {
    setCurrent(t.track_id); setLyrics(t.tracks?.lyrics || "這首歌尚未新增歌詞。");
    const audio = document.getElementById("shared-audio") as HTMLAudioElement | null;
    if(audio) { audio.src = `/api/share/${id}/audio/${t.track_id}`; await audio.play().catch(()=>setError("播放失敗，請再試一次")); }
  }
  return <main className="share"><div className="brand">iampikapan<span>.</span>playlist</div><div className="eyebrow" style={{marginTop:55}}>PRIVATE LINK / LISTEN ONLY</div>
    {!unlocked ? <><h1>THIS SPACE<br/><em style={{color:"transparent",WebkitTextStroke:"1px var(--cyan)"}}>IS YOURS.</em></h1><p className="notice">這是一個私人音樂播放清單。輸入分享密碼即可收聽。</p><form onSubmit={unlock} className="admin" style={{margin:"30px 0"}}><LockKeyhole color="var(--cyan)"/><h2>Enter password</h2><input className="field" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Playlist password" required/><button className="btn primary" style={{width:"100%"}} disabled={busy}>{busy?"驗證中…":"UNLOCK PLAYLIST ↗"}</button>{error&&<p className="error">{error}</p>}</form></> :
    <><h1>{title}</h1><p className="notice">{tracks.length} TRACKS · LISTEN ONLY</p><div style={{marginTop:28}}>{tracks.map((t,i)=><div key={t.track_id} className="tile track" style={{marginBottom:10}}><button className="play" onClick={()=>play(t)} aria-label="播放"><Play size={16}/></button><div style={{flex:1}}><strong>{t.tracks?.title || "Untitled track"}</strong><small>{t.tracks?.albums?.artist || "iampikapan"} · TRACK {String(i+1).padStart(2,"0")}</small></div><Music2 color="var(--cyan)"/></div>)}</div>{lyrics&&<><div className="eyebrow" style={{marginTop:34}}>LYRICS / NOW PLAYING</div><div className="lyrics">{lyrics}</div></>}<audio id="shared-audio" controls style={{width:"100%",marginTop:24}}/></>}
    <div className="footer">SHARED WITH YOU // iampikapan.playlist</div></main>;
}
