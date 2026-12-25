/* 세이브를 브라우저 안에서 읽는다. 이 파일에는 네트워크로 보내는 코드가 없다(구글 계정 저장은 cloud.js).
   파일 = [1]표식 길이 [n]표식 [4]판 [4]평문 길이 [16]IV [32]salt [16]MD5 [..]AES-256-CBC, 열쇠 = PBKDF2-SHA1 50회. 평문은 .NET BinaryFormatter */
(function (root) {
"use strict";
const MAGIC = "Tesla20260118", PW = "78nA1_IJKf_ZOUn1I8_KeM0", KEY = "lw2.save.v1", TD = new TextDecoder("utf-8"), KIND = ["Monster", "Card", "Party", "Building", "Job", "Map"];
async function decrypt(b) {
  if (!root.crypto || !root.crypto.subtle) throw new Error("이렇게 연 파일에서는 세이브를 읽을 수 없습니다. 온라인 도감에서 열어 주세요");
  const n = b[0]; if (n !== MAGIC.length || TD.decode(b.subarray(1, 1 + n)) !== MAGIC) throw new Error("LostWorld2 세이브가 아닙니다");
  const len = new DataView(b.buffer, b.byteOffset).getUint32(1 + n + 4, true), q = b.subarray(1 + n + 8);
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(PW), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-1", salt: q.slice(16, 48), iterations: 50 }, base, 256);
  const pt = await crypto.subtle.decrypt({ name: "AES-CBC", iv: q.slice(0, 16) }, await crypto.subtle.importKey("raw", bits, { name: "AES-CBC" }, false, ["decrypt"]), q.slice(64));
  if (pt.byteLength !== len) throw new Error("길이가 맞지 않습니다"); return new Uint8Array(pt);
}
/* .NET BinaryFormatter 읽기 */
const SZ = { 1: 1, 2: 1, 3: 1, 6: 8, 7: 2, 8: 4, 9: 8, 10: 1, 11: 4, 12: 8, 13: 8, 14: 2, 15: 4, 16: 8 };
function Reader(b) { this.b = b; this.dv = new DataView(b.buffer, b.byteOffset, b.byteLength); this.i = 0; this.cls = {}; this.obj = {}; }
Reader.prototype = {
  i32() { const v = this.dv.getInt32(this.i, true); this.i += 4; return v; },
  str() { let n = 0, s = 0, c; do { c = this.b[this.i++]; n |= (c & 127) << s; s += 7; } while (c & 128); const v = TD.decode(this.b.subarray(this.i, this.i + n)); this.i += n; return v; },
  prim(t) {
    if (t === 18) return this.str(); if (t === 17) return null; const n = SZ[t], i = this.i, d = this.dv; if (!n) throw new Error("자료형 " + t); this.i += n;
    return t === 1 || t === 2 ? d.getUint8(i) : t === 10 ? d.getInt8(i) : t === 6 ? d.getFloat64(i, true) : t === 7 ? d.getInt16(i, true) : t === 8 ? d.getInt32(i, true) : t === 11 ? d.getFloat32(i, true) : t === 14 ? d.getUint16(i, true) : t === 15 ? d.getUint32(i, true) : t === 3 ? d.getUint8(i) : Number(d.getBigInt64(i, true));
  },
  types(n) { const t = [...this.b.subarray(this.i, this.i + n)]; this.i += n; return [t, t.map(k => { if (k === 0 || k === 7) return this.b[this.i++]; if (k === 3) return this.str(); if (k === 4) { const s = this.str(); this.i += 4; return s; } return null; })]; },
  members(c) { const o = { __: c[0] }; c[1].forEach((m, k) => { o[m] = c[2][k] === 0 ? this.prim(c[3][k]) : this.rec(); }); return o; },
  many(n, f) { const v = []; while (v.length < n) { const x = f(); if (x && x.__nulls) for (let k = 0; k < x.__nulls; k++) v.push(null); else v.push(x); } return v; },
  rec() {
    const t = this.b[this.i++]; let id, v;
    switch (t) {
      case 1: { id = this.i32(); const c = this.cls[this.i32()]; if (!c) throw new Error("형식 정보 없음"); return this.obj[id] = this.members(c); }
      case 4: case 5: { id = this.i32(); const nm = this.str(), n = this.i32(), mem = []; for (let k = 0; k < n; k++) mem.push(this.str()); const ti = this.types(n); if (t === 5) this.i += 4; const c = this.cls[id] = [nm, mem, ti[0], ti[1]]; return this.obj[id] = this.members(c); }
      case 6: id = this.i32(); return this.obj[id] = this.str();
      case 8: return this.prim(this.b[this.i++]);
      case 9: return { __ref: this.i32() };
      case 10: return null;
      case 12: this.i += 4; this.str(); return this.rec();
      case 13: return { __nulls: this.b[this.i++] };
      case 14: return { __nulls: this.i32() };
      case 15: { id = this.i32(); const n = this.i32(), p = this.b[this.i++]; v = []; for (let k = 0; k < n; k++) v.push(this.prim(p)); return this.obj[id] = v; }
      case 16: case 17: { id = this.i32(); const n = this.i32(); return this.obj[id] = this.many(n, () => this.rec()); }
      case 7: { id = this.i32(); const at = this.b[this.i++], rank = this.i32(); let n = 1; for (let k = 0; k < rank; k++) n *= this.i32(); if (at > 2) this.i += 4 * rank; const ti = this.types(1); return this.obj[id] = this.many(n, () => ti[0][0] === 0 ? this.prim(ti[1][0]) : this.rec()); }
    }
    throw new Error("기록 종류 " + t);
  }
};
function parse(b) {
  let i = 0; while (i + 5 < b.length && !(b[i] === 12 && b[i + 1] === 2 && !b[i + 2] && !b[i + 3] && !b[i + 4])) i++;
  const r = new Reader(b); r.i = i + 5 < b.length ? i : 17; let top = null; while (r.i < b.length && b[r.i] !== 11) { const v = r.rec(); if (!top && v && v.__) top = v; }
  const de = x => x && x.__ref !== undefined ? r.obj[x.__ref] : x;
  const get = (o, k) => { o = de(o); if (!o) return null; if (de(o[k]) != null) return de(o[k]); for (const q in o) if (q.endsWith("+" + k) && de(o[q]) != null) return de(o[q]); return null; };
  const list = x => { const l = de(x); if (!l) return []; if (Array.isArray(l)) return l.map(de); if (l._items === undefined) return []; return (de(l._items) || []).slice(0, l._size || 0).map(de); };
  const val = x => { const v = de(x); return v && typeof v === "object" && v.value__ !== undefined ? v.value__ : v; };
  return { top, get, list, val };
}
const sid = s => s ? String(s).split("/").pop().replace(/\.asset$/, "") : null;
/* 필요한 것만 뽑는다. 이용자 번호, 길드, 채팅, 재화 해시는 읽지 않는다 */
function pick(b, id, S) {
  const p = parse(b), o = p.top, g = k => p.get(o, k), t = o && String(o.__).split(".").pop();
  if (t === "Monster") S.mon[id] = { id, m: sid(g("assetName")), l: g("level"), own: g("ownedCardCount"), got: g("lifetimeCardCount"), v: g("isVanguard") ? 1 : 0, mj: sid(g("mainJobMasterName")), sj: sid(g("subJobMasterName")), jobs: p.list(g("jobs")).map(j => [sid(p.get(j, "assetName")), p.get(j, "level"), p.get(j, "exp") || 0]), eq: p.list(g("equippedCardReferences")).map(e => [p.val(p.get(e, "kind")), p.get(e, "referenceId")]) };
  else if (t === "Weapon" || t === "Armor") S.card[id] = { t: t === "Weapon" ? "w" : "a", id: sid(g("assetName")), en: p.list(g("enhancements")).map(e => [p.val(p.get(e, "kind")), p.get(e, "level") || 1]) };
  else if (t === "Item") { const k = sid(g("assetName")); S.item[k] = (S.item[k] || 0) + (g("quantity") || 1); }
  else if (t === "Party") S.party[id] = { k: p.val(g("kind")), ids: p.list(g("monsterIds")), cave: sid(g("caveMasterName")) };
  else if (t === "Building") S.bld[id] = { id: sid(g("assetName")), l: g("level"), up: g("levelUpFinishAtUtc") != null ? 1 : 0 };
  else if (t === "Job") S.job[id] = sid(g("assetName"));
  else if (t === "Map") S.map[id] = { id: sid(g("assetName")), caves: p.list(g("caves")).map(c => [sid(p.get(c, "masterName")), p.get(c, "isCleared") ? 1 : 0]) };
  else return false; return true;
}
async function inflate(blob, how) { return new Uint8Array(await new Response(blob.stream().pipeThrough(new DecompressionStream(how))).arrayBuffer()); }
function untar(b) {
  const out = []; let i = 0, long = null; const z = (a, n) => { let e = a; while (e < a + n && b[e]) e++; return TD.decode(b.subarray(a, e)); };
  while (i + 512 <= b.length && b[i]) { const n = parseInt(z(i + 124, 12).trim() || "0", 8), ty = String.fromCharCode(b[i + 156]), pre = z(i + 257, 5) === "ustar" ? z(i + 345, 155) : ""; let nm = long || (pre ? pre + "/" : "") + z(i, 100); const d = b.subarray(i + 512, i + 512 + n); long = null;
    if (ty === "L") long = z(i + 512, n); else if (ty === "x") { const m = /(?:^|\n)\d+ path=([^\n]+)/.exec(TD.decode(d)); if (m) long = m[1]; } else if (ty === "0" || ty === "\0") out.push([nm, d]); i += 512 + Math.ceil(n / 512) * 512; }
  return out;
}
async function unzip(f) {
  if (typeof DecompressionStream === "undefined") throw new Error("이 브라우저는 zip 을 풀지 못합니다. .data 파일을 직접 골라 주세요");
  const tail = new Uint8Array(await f.slice(Math.max(0, f.size - 66000)).arrayBuffer()), dv = new DataView(tail.buffer); let e = tail.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("zip 을 읽지 못했습니다");
  const cd = new Uint8Array(await f.slice(dv.getUint32(e + 16, true), dv.getUint32(e + 16, true) + dv.getUint32(e + 12, true)).arrayBuffer()), v = new DataView(cd.buffer), out = []; let i = 0;
  while (i + 46 <= cd.length && v.getUint32(i, true) === 0x02014b50) { const m = v.getUint16(i + 10, true), cs = v.getUint32(i + 20, true), nl = v.getUint16(i + 28, true), nm = TD.decode(cd.subarray(i + 46, i + 46 + nl)), at = v.getUint32(i + 42, true); i += 46 + nl + v.getUint16(i + 30, true) + v.getUint16(i + 32, true);
    if (!want(nm) && !/\.(tar|tgz|tar\.gz)$/i.test(nm)) continue; const h = new DataView(await f.slice(at, at + 30).arrayBuffer()), s = at + 30 + h.getUint16(26, true) + h.getUint16(28, true), part = f.slice(s, s + cs); out.push([nm, m ? await inflate(part, "deflate-raw") : new Uint8Array(await part.arrayBuffer())]); }
  return out;
}
const want = n => /\.data$/i.test(n) && !/\/(AdventureHistory|TownNotification|GameData)\//.test("/" + n) && !/(^|\/)il2cpp\//.test(n);
async function read(files, say) {
  let q = []; const S = { mon: {}, card: {}, party: {}, bld: {}, job: {}, map: {}, item: {} }, bad = []; const open = async (nm, b) => { if (/\.(tgz|gz)$/i.test(nm)) b = await inflate(new Blob([b]), "gzip"); if (/\.(tar|tgz|gz)$/i.test(nm)) q.push(...untar(b).filter(x => want(x[0]))); else if (want(nm)) q.push([nm, b]); };
  for (const f of files) { const nm = f.webkitRelativePath || f.name; try { if (/\.zip$/i.test(nm)) { say("압축을 푸는 중입니다"); for (const [n, b] of await unzip(f)) await open(n, b); } else if (want(nm) || /\.(tar|tgz|gz)$/i.test(nm)) await open(nm, new Uint8Array(await f.arrayBuffer())); } catch (e) { bad.push([nm, e.message]); } }
  let n = 0; for (const [nm, b] of q) { try { if (pick(await decrypt(b), nm.split("/").pop().replace(/\.data$/i, ""), S)) n++; } catch (e) { bad.push([nm, e.message]); } if (n % 20 === 0) say(`${n} / ${q.length}`); }
  if (!Object.keys(S.mon).length) throw new Error(bad.length ? `몬스터 정보를 읽지 못했습니다 (${bad[0][1]})` : "고른 파일에 LostWorld2 의 세이브(.data)가 없습니다");
  const out = { at: Date.now(), n, bad: bad.length, mon: Object.values(S.mon), card: S.card, party: Object.values(S.party).sort((a, b) => a.k - b.k), bld: Object.values(S.bld), job: Object.values(S.job), map: Object.values(S.map), item: S.item };
  api.store(out); return out;
}
const api = { read, store(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { } }, decrypt, pick, unzip, untar, want, load() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, clear() { try { localStorage.removeItem(KEY); } catch (e) { } } };
if (typeof module !== "undefined") module.exports = api; else root.LW2Save = api;
})(typeof window !== "undefined" ? window : globalThis);
