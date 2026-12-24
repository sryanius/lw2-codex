/* LostWorld2 전투 엔진 (앱 1.0(41) libil2cpp.so 에서 읽은 규칙). 브라우저와 node 양쪽에서 쓴다. */
(function (root) {
"use strict";
const F = Math.floor, T = Math.trunc;
/* 굴림: 위 끝은 나오지 않는다(전투 기록 2,554타로 확인) */
function mk(D) {
  const by = a => Object.fromEntries(a.map(x => [x.id, x]));
  const MON = by(D.mon), WEP = by(D.wep), ARM = by(D.arm), SK = by(D.sk);
  const JK = { "1_Swordsman": 11, "1_Thief": 10, "1_Hunter": 14 };
  /* 강화: 능력치 강화는 "장비 레벨이 단계만큼 높을 때와의 차이", 단계마다 최소 1 */
  const wf = (k, l) => { const n = l - 1; return k === 10 ? [l + 1, l + 4, 0] : k === 11 ? [l + 2, l + 6, 0] : k === 12 ? [F(5 * n / 4) + 5, F(3 * n / 2) + 11, 0] : k === 13 ? [F(n / 2) + 2, 2 * n + 9, 0] : k === 14 ? [l + 1, l + 5, 0] : k === 15 ? [F(9 * n / 10) + 3, F(9 * n / 10) + 6, 0] : [F(n / 2) + 1, F(n / 2) + 3, F(n / 2) + 2]; };
  const af = (k, l) => { const n = l - 1; return k === 11 ? [F(n / 2) + 2, 0] : k === 13 ? [F(n / 3) + 2, 0] : k === 14 ? [0, F(n / 2) + 4] : [0, 0]; };
  const grow = (f, k, i, l, st) => { let v = 0; for (let q = 0; q < st; q++) v += Math.max(1, f(k, l + q + 1)[i] - f(k, l + q)[i]); return v; };
  const rnd2 = x => { const f = F(x), d = x - f; return d > .5 || d === .5 && f % 2 ? f + 1 : f; }, craft = (v, st) => st >= 3 ? v * 2 : st === 2 ? rnd2(v * 1.5) : st === 1 ? v : 0;
  /* 강화를 더한 장비 사본. e = {종류: 단계}. 여기 없는 종류(첫 타격, 빈사 피해, 흡수 등)는 반영하지 않는다 */
  function gearOf(t, id, e) {
    const o = Object.assign({}, t === "w" ? WEP[id] : ARM[id]); if (!e) return o; const s = k => e[k] || 0;
    if (t === "w") { if (s(100)) { o.mn += grow(wf, o.k, 0, o.lv, s(100)); o.mxd += grow(wf, o.k, 1, o.lv, s(100)); } if (s(300) + s(306)) o.mag += grow(wf, 16, 2, o.lv, s(300) + s(306)); if (s(300) + s(307)) o.heal += grow(wf, 16, 2, o.lv, s(300) + s(307)); o.ig = 10 * Math.min(3, s(101)); }
    else { if (s(200)) o.df += grow(af, o.k, 0, o.lv, s(200)); if (s(202) + s(303)) o.sd += s(202) + (s(303) ? grow(af, 14, 1, o.lv, s(303)) : 0); o.hp += (o.lv + 4) * Math.min(3, s(301)); o.mp += (F((o.lv - 1) / 3) + 6) * Math.min(3, s(302)); o.res += craft(F(o.lv / 2) + 2, s(203)); }
    return o;
  }
  /* 능력치: u = {m, l, v, job:[id,lv], sub:[id,lv], c:[["w"|"a"|"k", id, 강화], …]} */
  function stats(u) {
    const m = MON[u.m], i = Math.min(Math.max(u.l, 1), m.mx) - 1, s = { hp: m.st.hp[i], mp: m.st.mp[i], atk: m.st.atk[i], def: m.st.def[i], mag: m.st.mag[i], res: m.st.res[i], heal: m.st.heal[i], spd: m.st.spd[i], shield: 0, ahp: 0, amp: 0, hp0: 0, mp0: 0, cost: m.pt };
    if (m.ah) s.ahp = m.ah + F(u.l / 5);
    const sg = [...m.sg], wk = [...m.wk]; let slots = 0;
    for (const [t, id, e] of u.c || []) {
      if (t === "w") { const w = gearOf(t, id, e); s.mag += w.mag; s.heal += w.heal; s.spd += w.spd; slots += w.sl; }
      else if (t === "a") { const a = gearOf(t, id, e); s.hp += a.hp; s.mp += a.mp; s.def += a.df; s.res += a.res; s.spd += a.spd; slots += a.sl; s.ahp += a.ah || 0; s.amp += a.am || 0; s.hp0 += a.sh0 || 0; s.mp0 += a.sm0 || 0; for (const e of a.sg || []) if (!sg.includes(e)) sg.push(e); }
      else slots += SK[id].sl;
    }
    const J = jobs(u), g = J["2_Guardian"], h = J["1_Healer"], c = J["2_Cleric"], mg = J["1_Magician"];
    if (g) s.def += F(s.def * g / 200);
    s.heal += (h ? F(s.heal * h / 200) : 0) + (c ? F(s.heal * Math.min(20, c) * 2 / 1000) : 0);
    if (mg) s.mp += F(mg / 2) + 1;
    s.sg = sg; s.wk = wk; s.inv = m.inv; s.slots = slots; return s;
  }
  function jobs(u) { const o = {}; for (const j of [u.job, u.sub]) if (j && j[0]) o[j[0]] = (o[j[0]] || 0) + (j[1] || 1); return o; }
  /* 전투용 개체 */
  function unit(u, side, id) {
    const m = MON[u.m], s = stats(u), c = u.c || [];
    const b = { id, side, u, m, l: u.l, v: u.v ? 1 : 0, s, hp: 0, mp: 0, mhp: s.hp + (u.bhp || 0), mmp: s.mp, J: jobs(u), t: 0, fx: {}, wakeT: -1, deadT: -1, pt: null, ps: 0, cov: -1, gT: -1, g: null, insp: false };
    if (u.mhp) b.mhp = u.mhp; b.hp = u.hp == null ? b.mhp : u.hp; b.mp = u.mp == null ? b.mmp : u.mp;
    const act = c.map(([t, i, e]) => t === "w" ? { t, x: gearOf(t, i, e), tt: WEP[i].k === 14 ? 2 : WEP[i].id === "6_WandLight" ? 3 : WEP[i].k === 15 ? 4 : 1, tr: 0 } : t === "a" ? (ARM[i].k === 14 ? { t: "s", x: gearOf(t, i, e) } : null) : SK[i].pe ? null : { t: "k", x: SK[i], tt: SK[i].tt, tr: SK[i].tr }).filter(Boolean);
    b.heals = act.filter(a => a.t === "k" && a.x.k === 32); b.acts = act.filter(a => !(a.t === "k" && a.x.k === 32));
    b.P = {}; for (const [t, i] of c) if (t === "k" && SK[i].pe) b.P[SK[i].pe] = (b.P[SK[i].pe] || 0) + 1;
    return b;
  }
  const inv = (t, e) => e === 14 && t.m.fly || e === 31 && t.m.und || t.s.inv.includes(e);
  /* 전투 한 판. rng() 는 [0,1). log 를 주면 행동을 남긴다 */
  function battle(P, E, o) {
    o = o || {}; const rnd = o.rng || Math.random, R = (a, b) => b > a ? a + F(rnd() * (b - a)) : a, ok = p => R(0, 100) < p, pick = a => a[R(0, a.length)];
    const all = [...P, ...E], L = o.log, limit = o.boss ? 30 : 15, guild = o.guild || 0; let turn = 0;
    const alive = (s, x) => all.filter(b => b.side === s && b.hp > 0 && b !== x);
    const status = () => !alive(0).length ? 3 : !alive(1).length ? 1 : (guild ? turn >= guild : turn > limit) ? 2 : 0;
    const spd = b => b.s.spd - (b.fx.slow ? b.fx.slow.v : 0), def = b => Math.max(0, b.s.def - (b.fx.brk ? b.fx.brk.v : 0));
    const say = (k, b, t, v, x) => { if (L) L.push([turn, k, b ? b.id : 0, t ? t.id : 0, v || 0, x || ""]); };
    function hurt(b, v, phys) {
      const r = Math.min(b.hp, v); b.hp -= r; say("dmg", b, null, v);
      if (o.stat) o.stat(b, "in", r);
      if (b.hp > 0) { if (phys && b.fx.sleep) { delete b.fx.sleep; b.wakeT = turn; } }
      else { b.fx = {}; b.pt = null; b.ps = 0; b.deadT = turn; b.wakeT = -1; for (const c of all) if (c.pt === b) { c.pt = null; c.ps = 0; } say("dead", b); inspire(b); }
      return r;
    }
    function inspire(d) { for (const c of alive(d.side)) { const l = c.J["2_Inspirer"]; if (l && !c.insp) { c.insp = true; for (const a of alive(d.side)) a.fx.atk = a.fx.atk && a.fx.atk.v >= l ? a.fx.atk : { v: l, n: 0 }; } } }
    function heal(b, v) { if (v > 0 && b.m.und) v = F(v / 2) + (v & 1); const r = Math.min(v, b.mhp - b.hp); b.hp += r; if (r > 0) say("heal", b, null, r); return r; }
    /* 닿는 대상 */
    function reach(b, tt) {
      if (b.m.fly && tt < 7 && tt > 0 && tt !== 5) tt = 4;
      const en = alive(1 - b.side);
      if (tt === 1) { if (!b.v && alive(b.side).some(x => x.v)) return []; const f = en.filter(x => x.v); return f.length ? f : en; }
      if (tt === 3) { const f = en.filter(x => x.v); return f.length ? f : en; }
      if (tt === 6) { const f = en.filter(x => !x.v); return f.length ? f : en; }
      return en;
    }
    const best = (b, c) => { if (c.length < 2) return c[0]; if (b.side === 1) { const f = c.filter(x => x.v); if (f.length) return pick(f); } return pick(c); };
    function byJob(b, w, c) {
      if (c.length < 2) return c; const k = w.x.k, rear = () => { const r = c.filter(x => !x.v); return r.length ? r : c; }, low = () => { const h = Math.min(...c.map(x => x.hp)); return c.filter(x => x.hp === h); };
      if (k === 14 && b.P[1]) return rear(); if (k === 10 && b.P[2]) return low(); if (b.P[3]) return b.pt && c.includes(b.pt) ? [b.pt] : c;
      for (const j of [b.u.job, b.u.sub]) if (j) { if (j[0] === "1_Hunter" && k === 14) c = rear(); else if (j[0] === "1_Thief" && k === 10) c = low(); else if (j[0] === "2_Tracker" && b.pt && b.pt.hp > 0 && c.includes(b.pt)) c = [b.pt]; }
      return c;
    }
    const FX = { 46: "slow", 53: "brk", 7: "sleep", 41: "atk", 42: "pro" };
    const canFx = (t, k) => !t.fx[FX[k]] && !(k === 7 && t.m.und) && !t.m.ie.includes(k);
    function magicTargets(b, a) {
      const s = a.x;
      if (s.k === 32) { let c = alive(b.side).concat(b).filter(x => x.hp > 0 && x.hp < x.mhp); c = all.filter(x => c.includes(x)); if (s.tr !== 2 && c.length > 1) { const g = Math.max(...c.map(x => x.mhp - x.hp)); c = [c.find(x => x.mhp - x.hp === g)]; } return c; }
      if (s.k === 30) {
        if (s.ef === 46) { let c = alive(1 - b.side).filter(t => canFx(t, 46)); if (c.length > 1) { const g = Math.max(...c.map(spd)); c = c.filter(x => spd(x) === g); } return c.length ? [pick(c)] : []; }
        if (s.ef === 53) { let c = alive(1 - b.side); const f = c.some(x => x.v); c = c.filter(t => !!t.v === f && def(t) > 0 && canFx(t, 53)); if (c.length > 1) { const g = Math.min(...c.map(def)); c = c.filter(x => def(x) === g); } return c.length ? [pick(c)] : []; }
        if (s.ef === 41 || s.ef === 42) { let c = all.filter(x => x.side === b.side && x.hp > 0 && canFx(x, s.ef)); if (s.tt === 61) { const f = c.filter(x => x.v); c = f; } if (s.ef === 41) { const w = c.filter(x => x.acts.some(q => q.t === "w" && q.x.k !== 16)); c = w; } return c.length ? [pick(c)] : []; }
        const c = alive(1 - b.side).filter(t => canFx(t, s.ef)); return c.length ? [rear(b, c) || pick(c)] : [];
      }
      let c = reach(b, s.tt); if (s.tr === 2 || !c.length) return c;
      const q = rear(b, c.filter(t => !s.e || !inv(t, s.e))); if (q) return [q];
      if (b.side === 0 && s.e) { const n = c.filter(t => !inv(t, s.e)); if (n.length) { const w = n.filter(t => t.s.wk.includes(s.e)), h = n.filter(t => !t.s.sg.includes(s.e)); c = w.length ? w : h.length ? h : c; } }
      return [best(b, c)];
    }
    function rear(b, c) { if (!b.P[6] && !b.J["2_SpellSniper"]) return null; const r = c.filter(t => !t.v); return r.length ? pick(r) : null; }
    function usable(b, a) {
      if (a.t === "s") return true; if (a.t === "w") return reach(b, a.tt).length > 0;
      if (b.mp < a.x.mp) return false; const c = magicTargets(b, a); return a.x.k === 32 ? c.some(t => t.hp <= F(t.mhp * 5 / 10)) : c.length > 0;
    }
    function choose(b) {
      for (const a of b.heals) if (usable(b, a)) return a;
      const n = b.acts.length; for (let i = 0; i < n; i++) { const a = b.acts[(b.t + i) % n]; if (usable(b, a)) return a; } return null;
    }
    function guardian(b) {
      if (b.hp > F(b.mhp / 2)) return null; if (b.gT === turn) return b.g && b.g.hp > 0 ? b.g : null;
      let c = alive(b.side, b).filter(g => g.v && !g.fx.sleep && (g.P[4] || g.J["2_Guardian"]) && g.cov !== turn); if (!c.length) return null;
      const p = c.filter(g => g.P[4]); if (p.length) c = p; const h = Math.max(...c.map(g => g.hp)), g = pick(c.filter(x => x.hp === h));
      if (!ok(b.v ? (p.length ? 0 : 50) : 100)) return null; g.cov = turn; b.gT = turn; b.g = g; return g;
    }
    function strike(b, t, w, rate, st) {
      const ber = x => x.m.ber && x.hp > 0 && x.hp * 2 <= x.mhp, k = w.x.k, J = b.J;
      let a = R(w.x.mn, w.x.mxd) + b.s.atk; const base = a;
      if (k === 11 && J["1_Swordsman"]) a += F(base * J["1_Swordsman"] / 200); if (k === 10 && J["1_Thief"]) a += F(base * J["1_Thief"] / 200); if (k === 14 && J["1_Hunter"]) a += F(base * J["1_Hunter"] / 200);
      if (J["2_Tracker"] && st) a += F(base * J["2_Tracker"] * Math.min(10, st) / 1000);
      a = T(rate * a / 100) + (b.fx.atk ? b.fx.atk.v : 0);
      let d = def(t); const ig = Math.min(200, 2 * (w.x.ig || 0) + (k === 13 ? Math.min(200, J["1_Warrior"] || 0) : 0)); if (ig) d -= F(d * ig / 200);
      let v = Math.max(1, a - d); if (t.fx.sh) { v = Math.max(0, v - t.fx.sh.v); say("shield", t, null, v); } if (t.fx.pro) v = Math.max(0, v - t.fx.pro.v);
      if (v > 0) { v = F(v * (ber(b) ? 130 : 100) * (ber(t) ? 120 : 100) / 10000); if (v > 0) { const r = hurt(t, v, true); if (o.stat) o.stat(b, "out", r); if (t.m.ref && t.hp > 0 && k !== 14) { const q = F(r * t.m.ref / 100); if (q > 0) hurt(b, q, false); } } }
      if (w.x.e && t.hp > 0 && b.hp > 0) { if (inv(t, w.x.e)) say("inv", t); else { const p = w.x.ep, j = p <= 8 ? R(0, 3) : p <= 30 ? R(0, F(p / 3)) : p <= 99 ? R(0, F(p / 10)) : R(0, F(p / 16)); let q = Math.max(1, T(rate * Math.max(0, ok(50) ? p + j : p - j) / 100)); if (t.s.wk.includes(w.x.e)) q = Math.max(1, F(q * 3 / 2)); if (t.s.sg.includes(w.x.e)) q = Math.max(1, F(q / 2)); const r = hurt(t, q, false); if (o.stat) o.stat(b, "out", r); } }
    }
    function act(b) {
      const a = choose(b); if (!a) { say("none", b); return; }
      if (a.t !== "w") b.ps = 0;
      if (a.t === "s") { say("card", b, b, 0, a.x.id); b.fx.sh = { v: a.x.sd, n: -1 }; return; }
      if (a.t === "w") {
        let c = byJob(b, a, reach(b, a.tt)); const t0 = best(b, c), n = 1 + (b.P[5] || 0), plan = []; for (let i = 0; i < n; i++) plan.push([t0, 100 - 20 * Math.min(4, i), 1]);
        const gs = a.x.k === 12 ? b.J["1_Greatswordsman"] : 0; if (gs) { const r = reach(b, a.tt).filter(x => x !== t0); if (r.length) plan.push([pick(r), gs, 0]); }
        for (const [t, rate, cv] of plan) {
          if (b.hp <= 0) break; if (t.hp <= 0) continue; if (b.J["2_Tracker"] || b.P[3]) { if (t === t0) { if (b.pt === t) b.ps = Math.min(10, b.ps + 1); else { b.pt = t; b.ps = 0; } } }
          const g = cv ? guardian(t) : null, x = g || t, sp = a.x.k === 15 && b.J["1_Spearman"] ? 1 + b.J["1_Spearman"] * Math.min(1, x.hp / x.mhp) / 100 : 1; say("card", b, x, 0, a.x.id); strike(b, x, a, rate * sp, b.pt === t ? b.ps : 0);
        } return;
      }
      const s = a.x, c = magicTargets(b, a); if (!c.length) return; b.mp -= s.mp;
      for (const t of c) {
        if (b.hp <= 0) break; if (t.hp <= 0) continue; say("card", b, t, 0, s.id);
        if (s.k === 32) { const r = heal(t, b.s.heal + R(s.mn, s.mxd)); if (o.stat) o.stat(b, "heal", r); }
        else if (s.k === 30) {
          if (s.ef === 41 || s.ef === 42) t.fx[FX[s.ef]] = { v: Math.max(1, s.lv) + s.ev + F(b.s.mag / 20) + (R(0, 20) < b.s.mag % 20 ? 1 : 0), n: 0 };
          else if (ok(Math.max(0, Math.min(95, 50 + 5 * (b.l - t.l) + 2 * (b.s.mag - t.s.res))))) t.fx[FX[s.ef]] = { v: s.ef === 7 ? 0 : s.lv, n: 0 };
        } else {
          if (s.e && inv(t, s.e)) { say("inv", t); continue; } let v = b.s.mag - t.s.res + R(s.mn, s.mxd); v = Math.max(1, v);
          if (s.e && t.s.wk.includes(s.e)) v = F(v * 3 / 2); else if (s.e && t.s.sg.includes(s.e)) v = Math.max(1, F(v / 2));
          let pm = (b.J["2_Sorcerer"] || 0) * 5; if (s.tr === 0) pm += (b.J["2_SpellSniper"] || 0) * 2; v += F(v * pm / 1000); const r = hurt(t, v, false); if (o.stat) o.stat(b, "out", r);
        }
      }
    }
    for (const b of all) if (b.hp > 0) { b.hp = Math.min(b.mhp, b.hp + b.s.hp0); b.mp = Math.min(b.mmp, b.mp + b.s.mp0); }
    if (o.regen === false) for (const b of all) { if (b.u.hp != null) b.hp = b.u.hp; if (b.u.mp != null) b.mp = b.u.mp; }
    while (!status()) {
      const q = all.filter(b => b.hp > 0 || b.m.und && b.deadT !== turn).sort((x, y) => spd(y) - spd(x) || y.side - x.side);
      for (const b of q) {
        say("start", b); const st = status();
        if (!st && b.hp <= 0 && b.m.und && b.deadT !== turn) { b.hp = 1; b.t++; say("revive", b); continue; }
        if (b.hp <= 0) continue; delete b.fx.sh;
        if ((b.fx.sleep || b.wakeT === turn) && !st) { say("sleep", b); if (b.fx.sleep && ok(70)) delete b.fx.sleep; continue; }
        if (!st) act(b); b.t++;
      }
      for (const b of all) if (b.hp > 0) { if (b.s.ahp) heal(b, b.s.ahp); if (b.s.amp) b.mp = Math.min(b.mmp, b.mp + b.s.amp); }
      turn++;
    }
    return { res: status(), turn };
  }
  /* 한 행동의 피해·회복 범위 (첫 타격, 광폭·방패·상태 효과가 없을 때) */
  function range(a, t, x) {
    const weak = (e, v) => t.s.wk.includes(e) ? F(v * 3 / 2) : t.s.sg.includes(e) ? Math.max(1, F(v / 2)) : v, J = a.J;
    if (x.t === "w") {
      const w = x.x, k = w.k, q = v => { const b = v + a.s.atk, j = J[{ 11: "1_Swordsman", 10: "1_Thief", 14: "1_Hunter" }[k]]; let z = b + (j ? F(b * j / 200) : 0); if (k === 15 && J["1_Spearman"]) z = T(z * (100 + J["1_Spearman"]) / 100); const g = Math.min(200, 2 * (w.ig || 0) + (k === 13 ? J["1_Warrior"] || 0 : 0)); return Math.max(1, z - (t.s.def - F(t.s.def * g / 200))); };
      const o = { lo: q(w.mn), hi: q(Math.max(w.mn, w.mxd - 1)) };
      if (w.e && !inv(t, w.e)) { const p = w.ep, m = (p <= 8 ? 3 : p <= 30 ? F(p / 3) : p <= 99 ? F(p / 10) : F(p / 16)) - 1, d = Math.max(0, m); o.e = w.e; o.elo = Math.max(1, weak(w.e, Math.max(1, p - d))); o.ehi = Math.max(1, weak(w.e, p + d)); }
      else if (w.e) { o.e = w.e; o.elo = o.ehi = 0; } return o;
    }
    const s = x.x; if (s.k === 32) return { lo: a.s.heal + s.mn, hi: a.s.heal + Math.max(s.mn, s.mxd - 1), heal: 1 };
    if (s.k !== 20) return null; if (s.e && inv(t, s.e)) return { lo: 0, hi: 0 };
    const pm = (J["2_Sorcerer"] || 0) * 5 + (s.tr === 0 ? (J["2_SpellSniper"] || 0) * 2 : 0), q = v => { let z = weak(s.e, Math.max(1, a.s.mag - t.s.res + v)); return z + F(z * pm / 1000); };
    return { lo: q(s.mn), hi: q(Math.max(s.mn, s.mxd - 1)) };
  }
  const chance = (a, t) => Math.max(0, Math.min(95, 50 + 5 * (a.l - t.l) + 2 * (a.s.mag - t.s.res)));
  return { range, chance, MON, WEP, ARM, SK, stats, jobs, unit, battle, gearOf };
}
if (typeof module !== "undefined") module.exports = mk; else root.LW2Engine = mk;
})(typeof window !== "undefined" ? window : globalThis);
