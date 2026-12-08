"use client";
import { useEffect, useState } from "react";
import { browserSupabase } from "@/lib/supabase-browser";
import { Disc3, Music2, UploadCloud, LockKeyhole, LogOut, AudioLines } from "lucide-react";

type Album = { id: string; title: string; artist: string | null };
type Track = { id: string; title: string; lyrics: string | null; album_id: string | null; albums?: { title: string; artist: string | null } | null };
type Session = { access_token: string; user: { email?: string } };

export default function Home() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [albums, setAlbums] = useState<Album[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [albumTitle, setAlbumTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [trackTitle, setTrackTitle] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [albumId, setAlbumId] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [playlistPassword, setPlaylistPassword] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [nowPlaying, setNowPlaying] = useState<Track | null>(null);

  useEffect(() => {
    try {
      const sb = browserSupabase();
      sb.auth.getSession().then(({ data }) => { setSession(data.session as Session | null); setReady(true); });
      const { data } = sb.auth.onAuthStateChange((_event, next) => setSession(next as Session | null));
      return () => data.subscription.unsubscribe();
    } catch (e) { setMessage(e instanceof Error ? e.message : "設定尚未完成"); setReady(true); }
  }, []);

  async function api(path: string, init: RequestInit = {}) {
    if (!session) throw new Error("請先登入");
    const headers = new Headers(init.headers);
    headers.set("Authorization", "Bearer " + session.access_token);
    return fetch(path, { ...init, headers });
  }

  async function loadLibrary() {
    if (!session) return;
    const r = await api("/api/admin/library");
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || "讀取資料失敗");
    setAlbums(d.albums || []); setTracks(d.tracks || []);
  }

  useEffect(() => { if (session) loadLibrary().catch(e => setMessage(e.message)); }, [session]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const sb = browserSupabase();
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      setMessage("登入成功。");
    } catch (e) { setMessage(e instanceof Error ? e.message : "登入失敗"); }
    finally { setBusy(false); }
  }

  async function signOut() { await browserSupabase().auth.signOut(); setAlbums([]); setTracks([]); setShareUrl(""); }

  async function createAlbum(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage("");
    try {
      const r = await api("/api/admin/albums", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: albumTitle, artist }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "建立專輯失敗");
      setAlbumTitle(""); setArtist(""); await loadLibrary(); setMessage("專輯已建立。");
    } catch (e) { setMessage(e instanceof Error ? e.message : "操作失敗"); }
    finally { setBusy(false); }
  }

  async function uploadTrack(e: React.FormEvent) {
    e.preventDefault(); if (!audioFile) { setMessage("請選擇音訊檔案。"); return; }
    setBusy(true); setMessage("");
    try {
      const body = new FormData(); body.set("file", audioFile); body.set("title", trackTitle); body.set("lyrics", lyrics); if (albumId) body.set("albumId", albumId);
      const r = await api("/api/admin/tracks", { method: "POST", body }); const d = await r.json();
      if (!r.ok) throw new Error(d.error || "上傳失敗");
      setTrackTitle(""); setLyrics(""); setAudioFile(null); await loadLibrary(); setMessage("音樂已安全上傳至私人儲存空間。");
    } catch (e) { setMessage(e instanceof Error ? e.message : "上傳失敗"); }
    finally { setBusy(false); }
  }

  async function createPlaylist(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMessage(""); setShareUrl("");
    try {
      const r = await api("/api/admin/playlists", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: playlistTitle, password: playlistPassword }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "建立播放清單失敗");
      setShareUrl(d.shareUrl); setPlaylistTitle(""); setPlaylistPassword(""); setMessage("播放清單已建立。請複製分享連結與密碼，分開傳送。");
    } catch (e) { setMessage(e instanceof Error ? e.message : "建立失敗"); }
    finally { setBusy(false); }
  }

  if (!ready) return <main className="share"><div className="brand">iampikapan<span>.</span>playlist</div><p className="notice">INITIALIZING PRIVATE ARCHIVE…</p></main>;

  return <main className="shell">
    <header className="topbar"><div className="brand">iampikapan<span>.</span>playlist</div><div className="row" style={{flex: "initial", alignItems:"center"}}><span className="status">PRIVATE MUSIC SYSTEM</span>{session && <button className="btn" onClick={signOut}><LogOut size={14} style={{verticalAlign:"middle"}}/> 登出</button>}</div></header>
    <section className="hero"><div className="eyebrow">PERSONAL AUDIO ARCHIVE / 001</div><h1>YOUR SOUND.<br/><em>YOUR UNIVERSE.</em></h1><p>一個只屬於你的音樂收藏空間。整理專輯、收藏歌曲與歌詞，並以獨立密碼安全分享播放清單。</p></section>
    {!session ? <form className="admin" onSubmit={signIn}><div className="eyebrow">ADMIN ACCESS</div><h2 style={{margin:"10px 0 22px"}}>登入管理空間</h2><label>電子郵件</label><input className="field" type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="your@email.com"/><label>密碼</label><input className="field" type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="管理員密碼"/><button className="btn primary" style={{width:"100%"}} disabled={busy}>{busy?"登入中…":"SIGN IN ↗"}</button><p className="notice" style={{marginTop:15}}>此管理介面不提供公開註冊。請由 Supabase 專案管理員建立帳號。</p></form> : <>
      <div className="section-head"><div><div className="eyebrow">COLLECTION</div><h2>你的音樂資料庫</h2></div><span className="status">{tracks.length} TRACKS · {albums.length} ALBUMS</span></div>
      <div className="grid">{albums.map(a=><article className="tile" key={a.id}><div className="cover"><b>ALBUM / 0{albums.indexOf(a)+1}</b></div><h3>{a.title}</h3><p>{a.artist || "Unknown artist"}</p></article>)}</div>
      {albums.length===0 && <div className="empty">目前還沒有專輯。建立第一張專輯，開始收藏你的音樂。</div>}
      <div className="row" style={{alignItems:"stretch",marginTop:24}}>
        <form className="panel" onSubmit={createAlbum}><div className="eyebrow">01 / ORGANIZE</div><h2><Disc3 size={17} style={{verticalAlign:"middle",color:"var(--cyan)"}}/> 建立專輯</h2><label>專輯名稱</label><input className="field" value={albumTitle} onChange={e=>setAlbumTitle(e.target.value)} required placeholder="Album title"/><label>歌手 / Artist</label><input className="field" value={artist} onChange={e=>setArtist(e.target.value)} placeholder="Artist name"/><button className="btn primary" disabled={busy}>建立專輯</button></form>
        <form className="panel" onSubmit={uploadTrack}><div className="eyebrow">02 / ADD AUDIO</div><h2><UploadCloud size={17} style={{verticalAlign:"middle",color:"var(--cyan)"}}/> 上傳音樂</h2><label>歌曲名稱</label><input className="field" value={trackTitle} onChange={e=>setTrackTitle(e.target.value)} required placeholder="Track title"/><label>所屬專輯</label><select className="field" value={albumId} onChange={e=>setAlbumId(e.target.value)}><option value="">未分類</option>{albums.map(a=><option key={a.id} value={a.id}>{a.title}</option>)}</select><label>音訊檔案（單檔上限 50 MB）</label><input className="field" type="file" accept="audio/*" onChange={e=>setAudioFile(e.target.files?.[0] || null)} required/><label>歌詞</label><textarea className="field" rows={4} value={lyrics} onChange={e=>setLyrics(e.target.value)} placeholder="在這裡貼上歌詞…"/><button className="btn primary" disabled={busy}>上傳至私人空間</button></form>
      </div>
      <form className="panel" onSubmit={createPlaylist}><div className="eyebrow">03 / PRIVATE SHARING</div><h2><LockKeyhole size={17} style={{verticalAlign:"middle",color:"var(--cyan)"}}/> 建立密碼分享清單</h2><p className="notice">建立後會將目前資料庫中的歌曲加入清單。分享對象只能收聽，無法編輯或上傳。</p><div className="row"><div><label>播放清單名稱</label><input className="field" value={playlistTitle} onChange={e=>setPlaylistTitle(e.target.value)} required placeholder="My private playlist"/></div><div><label>獨立分享密碼</label><input className="field" type="password" minLength={6} value={playlistPassword} onChange={e=>setPlaylistPassword(e.target.value)} required placeholder="至少 6 個字元"/></div></div><button className="btn primary" disabled={busy}>建立分享連結 ↗</button>{shareUrl && <p className="success">分享連結：<a href={shareUrl} target="_blank" rel="noreferrer" style={{color:"var(--cyan)"}}>{shareUrl}</a><br/>請將連結與密碼分開傳送。<button type="button" className="btn" style={{marginLeft:10}} onClick={()=>navigator.clipboard.writeText(shareUrl)}>複製連結</button></p>}</form>
      <div className="section-head"><div><div className="eyebrow">LIBRARY / ALL TRACKS</div><h2>歌曲收藏</h2></div><AudioLines color="var(--cyan)"/></div>
      <div className="panel">{tracks.map(t=><div className="track" key={t.id}><button className="play" onClick={()=>setNowPlaying(t)}><Music2 size={16}/></button><div style={{flex:1}}><strong>{t.title}</strong><small>{t.albums?.title || "未分類"} · {t.albums?.artist || "Unknown artist"}</small></div></div>)}{tracks.length===0&&<div className="empty">還沒有歌曲。使用上方表單上傳第一首音樂。</div>}</div>
      {nowPlaying && <div className="player"><div className="player-meta"><strong>{nowPlaying.title}</strong><small>{nowPlaying.albums?.title || "iampikapan playlist"}</small></div><span className="notice">請從分享清單收聽已授權的歌曲</span><button className="btn" onClick={()=>setNowPlaying(null)}>關閉</button></div>}
    </>}
    {message && <p className={message.includes("成功")||message.includes("已")?"success":"error"}>{message}</p>}
    <footer className="footer">DESIGNED FOR YOUR SOUND // iampikapan.playlist</footer>
  </main>;
}
