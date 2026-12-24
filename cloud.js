/* 구글 로그인과 내 세이브 보관 (Supabase, 침묵의 기록자 도감과 같은 방식)
   URL_ 과 ANON 은 브라우저에 실리는 공개 값이다. 지키는 것은 lw2_save 표의 "본인 행만" 규칙이다.
   로그인하지 않으면 이 파일은 아무것도 보내지 않는다. */
(function (root) {
"use strict";
const URL_ = "https://peilvwrqgauwlaqojttq.supabase.co", ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBlaWx2d3JxZ2F1d2xhcW9qdHRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODcxNTU0MTEsImV4cCI6MjEwMjczMTQxMX0.ks353ZYcf79woaMNBCRLo4W5tRJgGiYyJKjMT3PS0pM", SK = "lw2.session.v1", VK = "lw2.pkce.v1", UK = "lw2.uid.v1";
const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const here = () => location.origin + location.pathname, session = () => ls(SK), EXP = "로그인이 끊겼습니다. 다시 로그인해 주세요";
function keepS(j) { if (!j || !j.access_token) return null; const s = { access: j.access_token, refresh: j.refresh_token || "", exp: Date.now() + (j.expires_in || 3600) * 1000, email: j.user && j.user.email || "", uid: j.user && j.user.id || "" }; ls(SK, s); return s; }
async function api(path, o) { o = o || {}; const h = { apikey: ANON, "Content-Type": "application/json", ...(o.headers || {}) }; if (o.token) h.Authorization = "Bearer " + o.token; return fetch(URL_ + path, { method: o.method || "GET", headers: h, body: o.body ? JSON.stringify(o.body) : undefined }); }
let busy = null;
async function fresh() {
  const s = session(); if (!s) throw new Error(EXP); if (s.exp - Date.now() > 60000) return s;
  busy = busy || (async () => { const r = await api("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: { refresh_token: s.refresh } }); if (r.ok) return keepS(await r.json()); if (r.status >= 400 && r.status < 500) ls(SK, null); throw new Error(r.status < 500 ? EXP : "서버가 응답하지 않습니다 (" + r.status + ")"); })().finally(() => { busy = null; });
  return busy;
}
const fail = async r => { throw new Error("저장소 오류 " + r.status + " " + (await r.text().catch(() => "")).slice(0, 100)); };
root.LW2Cloud = {
  can: /^https?:$/.test(location.protocol) && !!(root.crypto && root.crypto.subtle), signedIn: () => !!session(), email: () => (session() || {}).email || "",
  async signIn() {
    const a = new Uint8Array(64); crypto.getRandomValues(a); const v = b64(a.buffer); ls(VK, v); const u = new URL(URL_ + "/auth/v1/authorize");
    for (const [k, x] of [["provider", "google"], ["redirect_to", here()], ["code_challenge", b64(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v)))], ["code_challenge_method", "s256"], ["prompt", "select_account"]]) u.searchParams.set(k, x); location.assign(u.toString());
  },
  /* 로그인에서 돌아왔으면 마무리한다. 돌아온 것이 아니면 null */
  async complete() {
    const q = new URL(location.href).searchParams, code = q.get("code"), err = q.get("error_description") || q.get("error"); if (!code && !err) return null;
    history.replaceState(null, "", here() + "#save"); if (err) return { ok: false, error: q.get("error") === "access_denied" ? "로그인을 취소했습니다" : err };
    const v = ls(VK); ls(VK, null); if (!v) return { ok: false, error: "로그인 정보가 사라졌습니다. 다시 로그인해 주세요" };
    try { const r = await api("/auth/v1/token?grant_type=pkce", { method: "POST", body: { auth_code: code, code_verifier: v } }); if (!r.ok) return { ok: false, error: "로그인하지 못했습니다. 다시 눌러 주세요" }; const s = keepS(await r.json()); if (!s) return { ok: false, error: "로그인하지 못했습니다. 다시 눌러 주세요" }; const was = ls(UK); ls(UK, s.uid); return { ok: true, other: !!(was && was !== s.uid) }; } catch (e) { return { ok: false, error: "인터넷 연결을 확인해 주세요" }; }
  },
  signOut() { ls(SK, null); ls(VK, null); },
  async get() { const s = await fresh(), r = await api("/rest/v1/lw2_save?select=payload&user_id=eq." + s.uid, { token: s.access }); if (!r.ok) return fail(r); const a = await r.json(); return a.length ? JSON.parse(a[0].payload) : null; },
  async put(save) { const s = await fresh(), t = new Date().toISOString(), r = await api("/rest/v1/lw2_save", { method: "POST", token: s.access, headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: [{ user_id: s.uid, payload: JSON.stringify(save), saved_at: new Date(save.at).toISOString(), updated_at: t }] }); if (!r.ok) return fail(r); },
  async del() { const s = await fresh(), r = await api("/rest/v1/lw2_save?user_id=eq." + s.uid, { method: "DELETE", token: s.access }); if (!r.ok) return fail(r); }
};
})(window);
