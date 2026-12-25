/* LostWorld2 장비 맞추기. 가진 장비와 배운 마법을 한 장씩 바꿔 보며 고른 지역의 성공률이 오르는 조합을 찾는다.
   칸은 4칸, 같은 종류의 방어구와 같은 마법은 하나씩, 무기는 여러 개 낄 수 있다. 화면과 node 도구가 함께 쓴다 */
(function (root) {
"use strict";
const T = c => c[0] === "w" ? WEP[c[1]] : c[0] === "a" ? ARM[c[1]] : SK[c[1]], SLOT = 4;
const slots = cs => cs.reduce((a, c) => a + T(c).sl, 0), key = c => c[0] + c[1] + (c[2] ? JSON.stringify(c[2]) : "");
/* 순서가 뜻이 있는 것은 무기, 방패, 쓰는 마법뿐이다. 나머지 방어구와 늘 켜진 마법은 자리만 다르면 같은 조합으로 친다 */
const turn = c => c[0] === "w" || (c[0] === "a" ? ARM[c[1]].k === 14 : !SK[c[1]].pe), order = cs => cs.filter(turn).map(key).join() + "/" + cs.filter(c => !turn(c)).map(key).sort().join(), conf = us => us.map(u => u.v + ":" + order(u.c)).join("|");
const can = (m, c) => c[0] === "w" ? !m.pw.includes(WEP[c[1]].k) : c[0] === "a" ? !m.pa.includes(ARM[c[1]].k) : true;
function legal(u, cs) {
  if (slots(cs) > SLOT) return false; const seen = new Set();
  for (const c of cs) { if (!can(MON[u.m], c)) return false; const k = c[0] === "a" ? "a" + ARM[c[1]].k : c[0] === "k" ? "k" + c[1] : ""; if (k && seen.has(k)) return false; seen.add(k); }
  return true;
}
/* 몬스터 고유 마법과 직업으로 배운 마법 */
const learned = x => { const jl = Object.fromEntries(x.jobs), own = MON[x.m].sk || []; return D.sk.filter(s => own.includes(s.id) || s.jb.some(([j, l]) => (jl[j] || 0) >= l)).map(s => ["k", s.id, undefined, "k" + s.id]); };
/* 세이브에서 파티와 쓸 수 있는 장비를 꺼낸다. all 이면 다른 몬스터가 낀 장비도 쓴다 */
function start(S, ids, all) {
  const xs = ids.map(i => S.mon.find(x => x.id === i)).filter(x => x && MON[x.m]), inst = (r, q) => [q.t, q.id, q.en.length ? q.en.reduce((o, [a, b]) => (o[a] = (o[a] || 0) + b, o), {}) : undefined, r], ok = c => !!T(c);
  const us = xs.map(x => { const jl = Object.fromEntries(x.jobs); return { m: x.m, l: x.l, v: x.v, sv: x.id, job: JOB[x.mj] ? [x.mj, jl[x.mj] || 1] : null, sub: JOB[x.sj] ? [x.sj, jl[x.sj] || 1] : null, c: x.eq.map(([, r]) => { if (S.card[r]) return inst(r, S.card[r]); const id = String(r || "").split("/").pop(); return SK[id] ? ["k", id, undefined, "k" + id] : null; }).filter(c => c && ok(c)) }; });
  const mine = new Set(us.flatMap(u => u.c.map(c => c[3]))), other = new Set(S.mon.filter(x => !ids.includes(x.id)).flatMap(x => x.eq.map(e => e[1])));
  const bag = Object.entries(S.card).filter(([r]) => !mine.has(r) && (all || !other.has(r))).map(([r, q]) => inst(r, q)).filter(ok);
  return { us, bag, sk: xs.map(learned) };
}
/* 장비가 많으면 종류마다 레벨이 높은 것과 적의 약점을 찌르는 것만 남긴다 */
function trim(bag, weak) {
  const g = {}; for (const c of bag) { const o = T(c), k = c[0] + o.k; (g[k] = g[k] || []).push(c); } const out = [];
  for (const k in g) { const n = {}, v = c => T(c).lv + (T(c).e && weak.has(T(c).e) ? 3 : 0); let kinds = 0; for (const c of g[k].sort((a, b) => v(b) - v(a))) { const q = key(c); if (!n[q]) { if (kinds >= 5) continue; kinds++; n[q] = 0; } if (n[q]++ < 4) out.push(c); } }
  return out;
}
/* 목표: 모험은 전투 목록, 수련은 {gs: 적 무리, h: 시간} */
const line = f => { if (!f.gs) return f.filter(x => x.p >= 100 || Math.random() * 100 < x.p); const q = []; for (let t = 0; t < f.h * 6; t++) if (Math.random() < .5) q.push(f.gs[Math.floor(Math.random() * f.gs.length)]); return q; };
function play(us, fs, N) {
  let ok = 0, pr = 0; for (let i = 0; i < N; i++) { const q = line(fs), r = trip(us, q, {}); ok += r.ok; pr += r.ok || !q.length ? 1 : r.at / q.length; } return [ok, pr];
}
const score = (us, P, N) => { let s = 0; const ok = P.map(fs => { const r = play(us, fs, N); s += (r[0] + r[1]) / 2; return r[0] / N; }); return { s: s / N / P.length, ok }; };
/* 많이 돌릴 때는 화면이 멈추지 않게 나눠 돌린다 */
function* deep(us, P, N, tell) { let s = 0; const ok = []; for (const fs of P) { let o = 0; for (let n = 0; n < N; n += 100) { const r = play(us, fs, 100); o += r[0]; s += (r[0] + r[1]) / 2; yield tell; } ok.push(o / N); } return { s: s / N / P.length, ok }; }
/* 한 번에 바꿔 볼 수 있는 모든 경우 */
function moves(st, only) {
  const { us, bag, sk } = st, out = [], seen = new Set([conf(us)]);
  const add = (nu, nb, w) => { const k = conf(nu); if (!seen.has(k)) { seen.add(k); out.push({ us: nu, bag: nb, sk, w }); } };
  us.forEach((u, i) => {
    const put = (cs, more, nb, w) => { if (legal(u, cs)) add(us.map((x, j) => j === i ? { ...x, c: cs } : more && more[j] || x), nb, w); };
    /* 새 카드를 넣기: 빈칸에 더하기, 하나와 바꾸기, 두 칸짜리면 하나 더 빼기 */
    const place = (c, from) => {
      const has = u.c.length, rest = bag.filter(b => b !== c), opts = [];
      if (has < SLOT) opts.push([[...u.c, c], []], [[c, ...u.c], []]);
      for (let j = 0; j < has; j++) { const cs = u.c.map((x, k) => k === j ? c : x); opts.push([cs, [u.c[j]]]); if (slots(cs) > SLOT) for (let k = 0; k < has; k++) if (k !== j) opts.push([cs.filter((_, q) => q !== k), [u.c[j], u.c[k]]]); }
      for (const [cs, off] of opts) { const back = off.filter(x => x[0] !== "k");
        if (from == null) put(cs, null, [...rest, ...back], c);
        else { const o = us[from], left = o.c.filter(x => x !== c); put(cs, { [from]: { ...o, c: left } }, [...bag, ...back], c); if (back[0]) { const g = o.c.map(x => x === c ? back[0] : x); if (legal(o, g)) put(cs, { [from]: { ...o, c: g } }, [...bag, ...back.slice(1)], c); } } }
    };
    const pool = only || [...bag, ...sk[i]].filter((c, k, a) => a.findIndex(x => key(x) === key(c)) === k); pool.forEach(c => can(MON[u.m], c) && place(c));
    if (only) return;
    us.forEach((o, j) => { if (j !== i) o.c.forEach(c => c[0] !== "k" && can(MON[u.m], c) && place(c, j)); });
    u.c.forEach((c, j) => { put(u.c.filter((_, k) => k !== j), null, c[0] === "k" ? bag : [...bag, c]); for (let k = j + 1; k < u.c.length; k++) { const cs = [...u.c]; cs[j] = u.c[k]; cs[k] = c; put(cs, null, bag); } });
    add(us.map((x, j) => j === i ? { ...x, v: x.v ? 0 : 1 } : x), bag);
  });
  return out;
}
/* 수련처럼 전투가 많은 목표는 그만큼 적게 돌린다 */
const lite = P => Math.min(1, 7 / (P.reduce((a, f) => a + (f.gs ? f.h * 3 : f.length), 0) / P.length)), many = P => 800 * Math.max(.5, lite(P));
/* 점점 좁혀 가며 나은 것만 남긴다. stages = [[몇 번 돌릴지, 몇 개 남길지], …] */
function* screen(a, P, stages, at, from, to) {
  const total = a.length, last = stages.length - 1, k = lite(P); for (let s = 0; s <= last; s++) { const keepN = stages[s][1], N = stages[s][0] < 0 ? many(P) : Math.max(4, Math.ceil(stages[s][0] * k)); for (let i = 0; i < a.length; i++) { const t = { ...at, at: from + (to - from) * (s ? .7 + .3 * s / (last + 1) : .7 * i / total) }; a[i].r = N > 40 ? yield* deep(a[i].us, P, N, t) : score(a[i].us, P, N); if (i % 3 === 2 || N > 12) yield t; } a.sort((x, y) => y.r.s - x.r.s); a = a.slice(0, keepN); }
  return a;
}
/* 한 수씩 바꾸며 오른다. gain 보다 덜 오르면 멈춘다 */
function* climb(st, P, o) {
  let cur = st, base = yield* deep(cur.us, P, many(P), { round: 0, rounds: o.rounds, at: 0 }); const log = [];
  for (let n = 0; n < o.rounds; n++) { const a = yield* screen(moves(cur, o.only), P, [[8, 30], [40, 8], [200, 3], [-1, 1]], { round: n, rounds: o.rounds }, 0, 1); if (!a.length || a[0].r.s < base.s + o.gain) break; log.push({ w: a[0].w, from: base, to: a[0].r }); cur = a[0]; base = a[0].r; }
  return { st: cur, r: base, log };
}
/* 처음 상태와 얼마나 다른지 */
const less = (a, b) => { const q = b.map(key); return a.filter(c => { const i = q.indexOf(key(c)); if (i < 0) return true; q.splice(i, 1); return false; }).length; };
const far = (X, O) => X.reduce((s, u, i) => { const o = O[i], d = less(u.c, o.c) + less(o.c, u.c); return s + d + (!d && order(u.c) !== order(o.c) ? .5 : 0) + (u.v !== o.v ? 1 : 0); }, 0);
/* 되돌려도 성공률이 그대로인 바꾸기와 사기는 뺀다. 우연히 조금 낮게 나온 것까지 버리지 않도록, 애매하면 두 배로 더 돌려 합친 값으로 정한다.
   새로 끼운 것을 그냥 빼는 바꾸기는 3% 까지 봐준다 */
function* tidy(st, P, O) {
  const N = many(P), at = { round: 9, rounds: 9, at: .9 }; let cur = st, base = yield* deep(cur.us, P, N * 2, at); const floor = base.s - .015, cards = us => us.reduce((s, u) => s + u.c.length, 0);
  for (let n = 0; n < 12; n++) { const d = far(cur.us, O); if (!d) break; const a = moves(cur).map(x => ({ ...x, d: d - far(x.us, O), lo: cards(x.us) < cards(cur.us) ? floor - .015 : floor })).filter(x => x.d > 0); let ok = null; if (!a.length) break;
    for (const x of (yield* screen(a, P, [[40, 12], [150, 8]], at, 0, 1)).sort((p, q) => q.d - p.d || q.r.s - p.r.s)) { let r = yield* deep(x.us, P, N, at); if (r.s < x.lo - .03) continue; if (r.s < x.lo + .005) { const q = yield* deep(x.us, P, N * 2, at); r = { s: (r.s + 2 * q.s) / 3, ok: r.ok.map((v, i) => (v + 2 * q.ok[i]) / 3) }; } if (r.s >= x.lo) { ok = x; base = r; break; } }
    if (!ok) break; cur = ok; }
  return { st: cur, r: base };
}
const price = c => T(c).pr || 0, near = (a, b) => a.filter(x => x.r.s - b >= .85 * (a[0].r.s - b)).sort((x, y) => x.cost - y.cost)[0];
/* 상점에서 살 것: 하나씩만 보면 방패와 투구처럼 함께 사야 좋아지는 것을 놓치므로, 유망한 하나마다 두 번째까지 사 본다.
   오르는 폭이 85% 이상 비슷하면 싼 쪽을 고르고, 두 개가 뚜렷이 낫거나 더 싸면서 비슷할 때만 두 개를 고른다 */
function* shopping(st, P, items, o) {
  let cur = st, base = yield* deep(cur.us, P, many(P), { round: 0, rounds: o.max, at: 0 }); const log = [];
  while (log.length < o.max) {
    const at = { round: log.length, rounds: o.max }, mv = moves(cur, items); mv.forEach(x => { x.ws = [x.w]; x.cost = price(x.w); }); if (!mv.length) break;
    const A = yield* screen(mv, P, [[8, 50], [40, 18], [150, 18]], at, 0, .4), one = near(A, base.s); let pick = one;
    if (log.length + 2 <= o.max) {
      const top = {}; mv.forEach(x => { top[x.w[1]] = Math.max(top[x.w[1]] || 0, x.r.s); }); const good = new Set(Object.keys(top).sort((x, y) => top[y] - top[x]).slice(0, 10)), rest = items.filter(c => good.has(c[1])), tried = new Set(), B = []; for (const x of A) { const q = x.w[1] + "|" + x.us.findIndex(u => u.c.includes(x.w)); if (tried.has(q) || tried.size >= 6) continue; tried.add(q); for (const y of moves(x, rest)) { y.ws = [x.w, y.w]; y.cost = x.cost + price(y.w); B.push(y); } }
      const seen = new Set(), C = B.filter(x => { const q = conf(x.us); return seen.has(q) ? false : seen.add(q); }); if (C.length) { const two = near(yield* screen(C, P, [[6, 50], [40, 14], [150, 14]], at, .4, .95), base.s); if (two.r.s >= one.r.s + .03 || two.cost < one.cost && two.r.s >= one.r.s - .01) pick = two; }
    }
    const r = yield* deep(pick.us, P, many(P), { ...at, at: .97 }); if (r.s < base.s + o.gain * pick.ws.length * .8) break;
    pick.ws.forEach(w => log.push({ w, from: base, to: r })); cur = pick; base = r;
    /* 새로 산 것에 맞춰 가진 장비를 다시 나눈다 */
    const t = yield* climb(cur, P, { rounds: 2, gain: .015 }); if (t.log.length) { cur = t.st; base = t.r; log[log.length - 1].to = base; }
  }
  return { st: cur, r: base, log };
}
/* 목표를 스스로 고른다: 이길 가망은 있지만 아직 90% 가 안 되는 곳, 없으면 가장 멀리 가는 곳 하나 */
function aim(us, L) { const a = L.map(x => ({ ...x, r: score(us, [x.fs], 80) })), q = a.filter(x => x.r.ok[0] >= .03 && x.r.ok[0] < .9).sort((x, y) => y.r.s - x.r.s).slice(0, 3); return q.length ? q : a.filter(x => x.r.ok[0] < .9).sort((x, y) => y.r.s - x.r.s).slice(0, 1); }
const root2 = { order, aim, deep, shopping, tidy, far, start, trim, score, moves, climb, legal, learned, key, slots }; if (typeof module !== "undefined") module.exports = root2; root.LW2Fit = root2;
})(typeof window !== "undefined" ? window : globalThis);
