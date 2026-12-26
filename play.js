/* 내 세이브 · 계산기 · 시뮬 화면 (index.html 의 상수와 헬퍼, engine.js, save.js 를 쓴다) */
"use strict";
const G=LW2Engine(D), KEYP="lw2.play.v1", SAVE={d:LW2Save.load()};
const PL=(()=>{try{return JSON.parse(localStorage.getItem(KEYP))||{}}catch(e){return{}}})();
const keep=()=>{try{localStorage.setItem(KEYP,JSON.stringify(PL))}catch(e){}};
const cl=x=>JSON.parse(JSON.stringify(x)), P1=n=>(Math.round(n*10)/10).toLocaleString("ko-KR"), PC=x=>x>=.9995?"100%":x>=.995?(x*100).toFixed(1)+"%":x<=.0005?"0%":x<.005?(x*100).toFixed(1)+"%":Math.round(x*100)+"%";
const can=(m,t,id)=>t==="w"?!m.pw.includes(WEP[id].k):t==="a"?!m.pa.includes(ARM[id].k):true;
const nameOf=(t,id)=>t==="w"?WEP[id].n:t==="a"?ARM[id].n:SK[id].n, linkOf=(t,id)=>t==="w"?lW(id):t==="a"?lA(id):lS(id), slotOf=c=>(c[0]==="w"?WEP:c[0]==="a"?ARM:SK)[c[1]].sl;
const foeU=f=>({m:f.m,l:Math.min(f.l,MON[f.m].mx),v:f.v,c:[...f.k.map(x=>["k",x]),...(f.sf?[f.a,f.w]:[f.w,f.a]).flatMap((q,i)=>q.map(x=>[(i===0)===!f.sf?"w":"a",x]))],...(f.hp?{mhp:f.hp}:{})});
const basic=m=>[...m.bs.map(x=>["k",x]),...m.bw.map(x=>["w",x]),...m.ba.map(x=>["a",x])].slice(0,4);
const fresh=(id,l)=>({m:id,l:l||10,v:MON[id].v?1:0,job:["1_Swordsman",1],sub:null,c:basic(MON[id])});
/* 강화: 화면에서 고를 수 있는 것 */
const EN={100:"공격력",300:"MAG·HEAL",101:"DEF 무시",200:"DEF",301:"최대 HP",302:"최대 MP",203:"RES",303:"방패 방어"};
const ENA={102:"첫 타격 피해",103:"빈사 피해",150:"속성 피해",151:"상태 효과",152:"추가 공격",153:"HP 흡수",154:"MP 흡수",155:"MP 절감",180:"관통",181:"전체 공격",182:"사거리",201:"RES",202:"방패 방어",204:"물리 반사",205:"시작 때 보호",206:"빈사 회복",230:"자동 HP 회복",231:"자동 MP 회복",232:"시작 MP 회복",233:"시작 HP 회복",234:"방패 HP 회복",250:"SPD",304:"속성 피해",305:"속성 내성",306:"MAG",307:"HEAL",380:"상태이상 무효"};
const enOf=(t,id)=>t==="w"?(WEP[id].k===16?[100,300,101]:[100,101]):t==="a"?({10:[302,203],11:[200,301,203],12:[301,203],13:[200,301,203],14:[303,203]}[ARM[id].k]):[];
const enTxt=e=>e?Object.entries(e).filter(x=>x[1]).map(([k,v])=>`${EN[k]||ENA[k]||"강화 "+k} ${v}단계`).join(", "):"";

/* ── 세이브 → 화면에서 쓰는 몬스터 ── */
function saveUnit(x){
  const S=SAVE.d, jl=Object.fromEntries(x.jobs), c=x.eq.map(([k,r])=>{const q=S.card[r]; if(q) return [q.t,q.id,...(q.en.length?[q.en.reduce((o,[a,b])=>(o[a]=(o[a]||0)+b,o),{})]:[])]; const id=String(r||"").split("/").pop(); return SK[id]?["k",id]:null}).filter(z=>z&&(z[0]==="w"?WEP:z[0]==="a"?ARM:SK)[z[1]]);
  return {m:x.m,l:x.l,v:x.v,job:JOB[x.mj]?[x.mj,jl[x.mj]||1]:null,sub:JOB[x.sj]?[x.sj,jl[x.sj]||1]:null,c,sv:x.id};
}
const mine=()=>SAVE.d?SAVE.d.mon.filter(x=>MON[x.m]).sort((a,b)=>b.l-a.l):[];
const partyOf=p=>p.ids.map(i=>SAVE.d.mon.find(x=>x.id===i)).filter(x=>x&&MON[x.m]).map(saveUnit);

/* ── 몬스터 하나를 고치는 칸 ── */
const opt=(v,n,s)=>`<option value="${esc(v)}"${s?" selected":""}>${esc(n)}</option>`, sel=(p,k,o,lb,x)=>`<select id="u-${p}-${k}" data-u="${p}" data-k="${k}" aria-label="${lb}"${x||""}>${o}</select>`;
const rng=(a,b,s,f)=>Array.from({length:b-a+1},(_,i)=>opt(a+i,f?f(a+i):a+i,a+i===s)).join("");
const monOpts=(u,empty)=>(empty?opt("","비워 두기",!u):"")+(mine().length?`<optgroup label="내 몬스터 (세이브)">${mine().map(x=>opt("s:"+x.id,`${MON[x.m].n} Lv ${x.l}`,u&&u.sv===x.id)).join("")}</optgroup>`:"")+[1,2].map(g=>`<optgroup label="GRADE ${g}">${[...D.mon].filter(m=>m.gr===g).sort((a,b)=>a.n.localeCompare(b.n,"ko")).map(m=>opt(m.id,`${m.n} (${D.rk[m.r]})`,u&&!u.sv&&u.m===m.id)).join("")}</optgroup>`).join("");
const itTxt=(t,o)=>t==="w"?`${o.n} Lv ${o.lv} (${o.mn}~${o.mxd}${o.mag?", MAG +"+o.mag:""})`:t==="a"?`${o.n} Lv ${o.lv} (${[o.hp&&"HP +"+o.hp,o.mp&&"MP +"+o.mp,o.df&&"DEF +"+o.df,o.sd&&"방패 +"+o.sd,o.res&&"RES +"+o.res].filter(Boolean).join(", ")})`:o.pe?`${o.n} (항상 발동)`:`${o.n} (MP ${o.mp}${o.mxd?`, ${o.mn}~${o.mxd}`:""})`;
function cardOpts(u,c){
  const m=MON[u.m], g=(lb,t,a)=>a.length?`<optgroup label="${lb}">${a.map(o=>opt(t+":"+o.id,itTxt(t,o),c&&c[0]===t&&c[1]===o.id)).join("")}</optgroup>`:"", lvs=a=>[...a].sort((x,y)=>x.lv-y.lv);
  return opt("","빈 칸",!c)+Object.entries(D.wk).filter(([k])=>!m.pw.includes(+k)).map(([k,n])=>g(n,"w",lvs(D.wep.filter(o=>o.k==k)))).join("")+Object.entries(D.ak).filter(([k])=>!m.pa.includes(+k)).map(([k,n])=>g(n,"a",lvs(D.arm.filter(o=>o.k==k)))).join("")+g("마법","k",lvs(D.sk.filter(s=>!s.pe||m.sk.includes(s.id)||c&&c[1]===s.id)));
}
function editor(u,p,o){
  o=o||{}; if(!u) return `<div class="ed"><label class="fd wide">몬스터 ${sel(p,"m",monOpts(null,1),"몬스터")}</label></div>`;
  const m=MON[u.m], used=u.c.reduce((a,c)=>a+slotOf(c),0), slots=[0,1,2,3].map(i=>u.c[i]||null);
  return `<div class="ed"><label class="fd wide">몬스터 ${sel(p,"m",monOpts(u,o.empty),"몬스터")}</label>
   <label class="fd">레벨 ${sel(p,"l",rng(1,m.mx,Math.min(u.l,m.mx)),"레벨")}</label><label class="fd">자리 ${sel(p,"v",opt(1,"전열",u.v)+opt(0,"후열",!u.v),"자리")}</label>
   ${["job","sub"].map(k=>`<label class="fd">${k==="job"?"메인":"서브"} 직업 ${sel(p,k,opt("","없음",!u[k])+D.job.map(j=>opt(j.id,j.n,u[k]&&u[k][0]===j.id)).join(""),k==="job"?"메인 직업":"서브 직업")}</label><label class="fd">직업 레벨 ${sel(p,k+"l",rng(1,20,u[k]?u[k][1]:1),"직업 레벨",u[k]?"":" disabled")}</label>`).join("")}</div>
   <div class="ed slots">${slots.map((c,i)=>`<div class="fd wide"><span>카드 ${i+1}</span><div class="sl">${sel(p,"c"+i,cardOpts(u,c),"카드 "+(i+1))}${c&&enOf(c[0],c[1]).length?`<details class="en"${c[2]?" open":""}><summary>강화${c[2]&&enTxt(c[2])?` <b>${enTxt(c[2])}</b>`:""}</summary><div>${enOf(c[0],c[1]).map(k=>`<label>${EN[k]} ${sel(p,"e"+i+"."+k,rng(0,3,c[2]&&c[2][k]||0,v=>v?v+"단계":"없음"),EN[k]+" 강화")}</label>`).join("")}</div></details>`:""}</div></div>`).join("")}</div>
   ${used>4?`<p class="warn">카드 칸은 4칸인데 ${used}칸을 쓰고 있습니다. 게임에서는 이렇게 낄 수 없습니다.</p>`:""}<p class="fine"><button type="button" class="chip" data-act="basic" data-u="${p}">기본 장비로 채우기</button> <button type="button" class="chip" data-act="strip" data-u="${p}">모두 빼기</button></p>`;
}
/* p: "calc.me" 꼴의 자리 */
const slot=p=>{const [t,k]=p.split(".");return [PL[t],k]};
function edit(p,k,v){
  const [o,i]=slot(p); let u=o[i];
  if(k==="m"){ if(!v){o[i]=null} else if(v.startsWith("s:")){const x=SAVE.d.mon.find(q=>q.id===v.slice(2)); o[i]=saveUnit(x)} else {const n=fresh(v,u?Math.min(u.l,MON[v].mx):10); if(u&&!u.sv){n.job=u.job;n.sub=u.sub} o[i]=n} return; }
  if(k==="l") u.l=+v; else if(k==="v") u.v=+v; else if(k==="job"||k==="sub") u[k]=v?[v,u[k]?u[k][1]:1]:null; else if(k==="jobl"||k==="subl") u[k.slice(0,3)][1]=+v;
  else if(k[0]==="c"){ const a=[0,1,2,3].map(q=>u.c[q]||null); a[+k[1]]=v?[v[0],v.slice(2)]:null; u.c=a.filter(Boolean); }
  else if(k[0]==="e"){ const [q,e]=k.slice(1).split("."), c=u.c[+q]; c[2]={...(c[2]||{}),[e]:+v}; if(!Object.values(c[2]).some(Boolean)) c.length=2; }
}
const statBox=u=>{const s=G.stats(u), b=G.stats({m:u.m,l:u.l,c:[]}); return `<div class="stt">${Object.keys(STN).map(k=>`<div><em>${STN[k]}</em><b>${s[k]}</b>${s[k]!==b[k]?`<i class="df">${b[k]} ${s[k]>b[k]?"+":"-"} ${Math.abs(s[k]-b[k])}</i>`:""}</div>`).join("")}</div>`};
const uLine=u=>`${u.v?"전열":"후열"}${u.job?" · "+[u.job,u.sub].filter(Boolean).map(j=>`${esc(JOB[j[0]].n)} ${j[1]}`).join(", "):""} · ${u.c.map(c=>esc(nameOf(c[0],c[1]))).join(", ")||"장비 없음"}`;

/* ── 모험 되풀이 ── */
function trip(us,fights,o){
  let hp=us.map(()=>null), mp=us.map(()=>null); const T=o.T; let turns=0;
  for(let i=0;i<fights.length;i++){
    const f=fights[i], A=us.map((u,j)=>G.unit(hp[j]==null?u:{...u,hp:hp[j],mp:mp[j]},0,j+1)), E=f.e.map((u,j)=>G.unit(u,1,j+11));
    const r=G.battle(A,E,{boss:f.b,guild:f.tl,log:o.log&&o.log[i],stat:T&&((b,k,v)=>{if(b.side===0)T[b.id-1][k]+=v;else if(k==="in")T.foe+=v})});
    turns+=r.turn; hp=A.map(x=>Math.max(0,x.hp)); mp=A.map(x=>x.mp); if(o.step) o.step(i,r,hp,A);
    if(r.res!==1) return {ok:0,at:i,res:r.res,turns,hp,A};
  }
  return {ok:1,at:fights.length,res:1,turns,hp,A:null};
}
const battles=c=>c.ev.filter(e=>e.k===30), fightOf=e=>({b:e.b?1:0,p:e.p,e:e.f.map(f=>({...foeU(f),...(e.bh?{bhp:Math.round(e.bh/e.f.length)}:{})})),n:names(e.f),x:sum(e.f,"x")*(e.b?10:1),g:sum(e.f,"g")});
const lockOf=c=>c.ev.filter(e=>e.k===20&&e.key).map(e=>ITEM[e.key].n), lockTxt=c=>[...new Set(c.ev.filter(e=>e.k===20&&e.key).map(e=>e.key))].map(k=>SAVE.d?.item?.[k]?`<span class="tag g">${esc(ITEM[k].n)} 있음</span>`:`<span class="tag w">${esc(ITEM[k].n)} 필요</span>`).join("");
const RATE=[.028,.055,.08,.13,.22], cardP=f=>1-f.reduce((a,x)=>a*(1-RATE[MON[x.m].r]),1), hoursOf=c=>c.ev.length/6, trainCards=c=>c.w.reduce((a,g)=>a+cardP(g),0)/c.w.length*3;
/* 깬 곳의 재탐험: 강적은 나오지 않지만 걸리는 시간은 그대로다. x 경험치, k 카드(1시간, 모두 이겼을 때) */
const reCave=c=>({...c,ev:c.ev.filter(e=>!(e.k===30&&e.b))}), retry=c=>{const b=battles(reCave(c)),h=hoursOf(c);return {n:b.length,x:b.reduce((a,e)=>a+sum(e.f,"x")*e.p/100,0)/h,k:b.reduce((a,e)=>a+cardP(e.f)*e.p/100,0)/h}};
/* 수련 1시간에 나오는 몬스터별 카드: 적마다 차례로 뽑고 한 장이 나오면 멈춘다 */
const drops=c=>{const o={};for(const g of c.w){let p=1;for(const f of g){const r=RATE[MON[f.m].r];o[f.m]=(o[f.m]||0)+p*r*3/c.w.length;p*=1-r}}return o};
const groupsOf=c=>c.w.map(g=>({b:0,e:g.map(foeU),n:names(g),x:sum(g,"x"),g:sum(g,"g")}));
function simFirst(us,c,N){
  const fs=battles(c).map(fightOf), T=us.map(()=>({out:0,in:0,heal:0})); T.foe=0; const lost=fs.map(()=>0), live=us.map(()=>0), left=us.map(()=>0); let ok=0,turns=0,draw=0;
  for(let i=0;i<N;i++){ const q=[],ix=[]; fs.forEach((f,k)=>{if(f.p>=100||Math.random()*100<f.p){q.push(f);ix.push(k)}}); const r=trip(us,q,{T}); ok+=r.ok; turns+=r.turns; if(!r.ok){lost[ix[r.at]]++;if(r.res===2)draw++} r.hp.forEach((h,j)=>{if(h>0){live[j]++;left[j]+=h||0}else if(h==null)live[j]++}); }
  return {N,ok:ok/N,turns:turns/N,draw:draw/N,lost:lost.map(x=>x/N),live:live.map(x=>x/N),left:left.map(x=>x/N),T:T.map(t=>({out:t.out/N,in:t.in/N,heal:t.heal/N})),fs};
}
/* 수련: 10분마다 50% 확률로 전투, 전투 사이에는 회복이 없다 */
const HRS=[1,2,3,4,6,8,12];
function simTrain(us,c,N,maxH){
  const gs=groupsOf(c), H=Array.isArray(maxH)?maxH:HRS.filter(h=>h<=(maxH||12)), ok=H.map(()=>0), ex=H.map(()=>0), go=H.map(()=>0), lost=gs.map(()=>0), met=gs.map(()=>0); let bt=0;
  for(let i=0;i<N;i++){ let hp=us.map(()=>null), mp=us.map(()=>null), x=0,g=0,dead=false; const end=H[H.length-1]*6;
    for(let t=1;t<=end&&!dead;t++){ if(Math.random()<.5){ const k=Math.floor(Math.random()*gs.length), f=gs[k], A=us.map((u,j)=>G.unit(hp[j]==null?u:{...u,hp:hp[j],mp:mp[j]},0,j+1)), r=G.battle(A,f.e.map((u,j)=>G.unit(u,1,j+11)),{}); bt++; met[k]++; hp=A.map(q=>Math.max(0,q.hp)); mp=A.map(q=>q.mp); if(r.res!==1){dead=true;lost[k]++;break} x+=f.x; g+=f.g; }
      const h=H.indexOf(t/6); if(h>=0){ok[h]++;ex[h]+=x;go[h]+=g} } }
  return {N,H,ok:ok.map(x=>x/N),ex:ex.map(x=>x/N),go:go.map(x=>x/N),lost:lost.map((x,i)=>met[i]?x/met[i]:0),met,gs,bt};
}

/* ── 계산기 ── */
function calc(){
  PL.calc=PL.calc||{}; const C=PL.calc; if(!C.me||!MON[C.me.m]) C.me=mine().length?saveUnit(mine()[0]):fresh("1_Mantis",10); if(!C.foe||!MON[C.foe.m]) C.foe={...foeU(battles(CAVE["1_1_Cave"]||D.cave[0])[0]?.f[0]||D.cave.find(c=>c.w.length).w[0][0])};
  const u=C.me,m=MON[u.m],g=D.grow[m.gr+"_"+m.r]; C.to=Math.min(m.mx,Math.max(C.to||0,Math.min(m.mx,u.l+1))); let cc=0,gg=0; for(let l=u.l;l<C.to;l++){cc+=g.need[l];gg+=g.gold[l-1]}
  const a=G.unit(u,0,1), b=G.unit(C.foe,1,2), cv=CAVE[C.cv]||null, foes=c=>{const s=new Map();for(const f of [...battles(c).flatMap(e=>e.f),...c.w.flat()]) s.set(JSON.stringify([f.m,f.l,f.v,f.w,f.a,f.k]),f);return [...s.values()]};
  const cards=x=>x.heals.concat(x.acts);
  const dmgT=(x,y)=>{const r=cards(x).map(q=>{const n=q.t==="s"?ARM[q.x.id].n:q.x.n; if(q.t==="s") return [esc(n),"다음 차례까지 물리 피해 "+q.x.sd+" 감소","-","-"]; const d=G.range(x,y,q); if(!d) return [esc(n),q.x.ef===41||q.x.ef===42?`아군 ${D.ef[q.x.ef]}`:`${D.ef[q.x.ef]} 성공률 ${G.chance(x,y)}%`,"-","-"]; if(d.heal) return [esc(n),`HP ${d.lo} ~ ${d.hi} 회복`,"-","-"];
      const lo=d.lo+(d.elo||0),hi=d.hi+(d.ehi||0),far=q.t==="w"&&!x.v&&q.tt===1&&!x.m.fly; return [esc(n)+(far?'<br><span class="fine">후열에서는 앞에 동료가 없을 때만</span>':""),`${lo===hi?lo:lo+" ~ "+hi}${d.e?` <span class="fine">(${D.el[d.e]} ${d.elo===d.ehi?d.elo:d.elo+"~"+d.ehi} 포함)</span>`:""}`,P1((lo+hi)/2),hi<=0?"-":(Math.ceil(y.mhp/hi)===Math.ceil(y.mhp/Math.max(1,lo))?Math.ceil(y.mhp/hi):`${Math.ceil(y.mhp/hi)} ~ ${Math.ceil(y.mhp/Math.max(1,lo))}`)+"번"]});
    return r.length?tbl(["쓰는 것","한 번 피해","평균","쓰러뜨리기까지"],r):'<p class="muted">쓸 수 있는 무기나 마법이 없습니다.</p>'};
  $("#out").innerHTML=`<div class="two"><div>
   ${blk("내 몬스터",editor(u,"calc.me"))}</div><div>
   ${blk(`${esc(m.n)} Lv ${u.l}`,`${statBox(u)}<p class="fine" style="margin-top:8px">작은 글씨는 «몬스터 자체 + 장비와 직업» 입니다.</p><dl class="dgrid">${cell("출격 코스트",m.pt+" / 14")}${cell("카드 칸",u.c.reduce((q,c)=>q+slotOf(c),0)+" / 4")}${cell("약점",a.s.wk.length?a.s.wk.map(el).join(""):"")}${cell("내성",a.s.sg.length?a.s.sg.map(el).join(""):"")}${cell("턴마다 HP 회복",a.s.ahp||"")}</dl>`)}
   ${blk("레벨업 비용",u.l>=m.mx?"<p>최대 레벨입니다.</p>":`<p>Lv ${u.l} 에서 <select id="c-to" aria-label="목표 레벨">${rng(u.l+1,m.mx,C.to,l=>"Lv "+l)}</select> 까지 카드 <b>${nf(cc)}장</b>, <b>${nf(gg)} 골드</b></p>${haveTxt(u,C.to,cc)}`)}</div></div>
   ${blk("상대",`<div class="ed"><label class="fd">지역에서 고르기 <select id="c-cv" aria-label="지역">${opt("","지역을 고르세요",!cv)}${caveOpts(C.cv)}</select></label><label class="fd">나오는 적 <select id="c-foe" aria-label="나오는 적"${cv?"":" disabled"}>${cv?opt("","적을 고르세요",1)+foes(cv).map((f,i)=>opt(i,`${MON[f.m].n} Lv ${f.l} (${[...f.w.map(x=>WEP[x].n),...f.a.map(x=>ARM[x].n),...f.k.map(x=>SK[x].n)].join(", ")||"맨몸"})`,0)).join(""):""}</select></label></div>
    <p><b>${esc(MON[C.foe.m].n)} Lv ${C.foe.l}</b> <span class="muted">HP ${b.mhp} · DEF ${b.s.def} · RES ${b.s.res} · ${uLine(C.foe)}</span></p>${fold("상대를 직접 고치기",editor(C.foe,"calc.foe"),C.fo)}`)}
   <div class="two">${blk(`내가 상대에게 <small class="fine">${esc(MON[C.foe.m].n)} HP ${b.mhp}</small>`,dmgT(a,b))}${blk(`상대가 나에게 <small class="fine">${esc(m.n)} HP ${a.mhp}</small>`,dmgT(b,a))}</div>
   <p class="fine">방패, 광폭, 상태 효과가 없을 때의 값입니다. 창병 보너스는 상대 HP 가 가득일 때 기준입니다.</p>`;
  $("#c-to")&&($("#c-to").onchange=e=>{C.to=+e.target.value;keep();calc()}); $("#c-cv").onchange=e=>{C.cv=e.target.value;keep();calc()};
  $("#c-foe").onchange=e=>{if(e.target.value==="")return;C.foe=foeU(foes(cv)[+e.target.value]);keep();calc()};
  const d=$$("details.f").find(x=>x.querySelector('[data-u="calc.foe"]')); if(d) d.ontoggle=()=>C.fo=d.open?1:0;
}
const haveTxt=(u,to,need)=>{const x=u.sv&&SAVE.d&&SAVE.d.mon.find(q=>q.id===u.sv); return x?`<p class="fine">세이브에는 카드가 ${x.own}장 있습니다.${x.own<need?` ${nf(need-x.own)}장이 더 필요합니다.`:" 카드는 충분합니다."}</p>`:""};
const caveOpts=s=>Object.values([...D.cave].sort((a,b)=>a.mp-b.mp||a.lv-b.lv||a.no-b.no).reduce((o,c)=>{const k=c.mp+"_"+c.lv;(o[k]=o[k]||[`${mapN(c.mp)} · Lv ${c.lv}`,[]])[1].push(c);return o},{})).map(([h,a])=>`<optgroup label="${esc(h)}">${a.filter(c=>c.w.length||battles(c).length).map(c=>opt(c.id,`${c.n} (Lv ${c.lv})`,s===c.id)).join("")}</optgroup>`).join("");

/* ── 시뮬 ── */
function sim(id){
  PL.sim=PL.sim||{}; const Q=PL.sim; Q.md=Q.md||"first"; if(id&&CAVE[id]){Q.cv=id;Q.gd=""} if(!Q[0]&&!Q[1]&&!Q[2]&&!Q[3]) (SAVE.d&&SAVE.d.party[0]?partyOf(SAVE.d.party[0]):[fresh("2_Goblin",5),fresh("1_Mantis",5),fresh("1_Kobold",5),fresh("1_Emberling",5)]).forEach((u,i)=>Q[i]=u);
  for(let i=0;i<4;i++) if(Q[i]&&!MON[Q[i].m]) Q[i]=null; const us=[0,1,2,3].map(i=>Q[i]).filter(Boolean), cost=us.reduce((a,u)=>a+MON[u.m].pt,0);
  if(!CAVE[Q.cv]) Q.cv=D.cave.find(c=>c.lv===1&&c.w.length&&battles(c).length).id; const gd=D.guild.find(x=>x.id===Q.gd), c=CAVE[Q.cv]; if(!gd){ if(Q.md==="train"&&!c.w.length) Q.md="first"; if(Q.md==="first"&&!battles(c).length) Q.md="train"; }
  $("#out").innerHTML=`${blk("파티",`<div class="pt">${[0,1,2,3].map(i=>{const u=Q[i];return `<details class="mb"${Q.op===i?" open":""} data-mb="${i}"><summary>${u?pic(MON[u.m].i):pic("")}<span class="nm"><b>${u?`${esc(MON[u.m].n)} Lv ${u.l}`:"빈 자리"}</b><span class="sub">${u?uLine(u):"눌러서 몬스터를 넣으세요"}</span>${u?`<span class="sub num">${(s=>`HP ${s.hp} · ATK ${s.atk} · DEF ${s.def}${s.mag?" · MAG "+s.mag:""} · SPD ${s.spd}`)(G.stats(u))}</span>`:""}</span></summary><div class="in">${editor(u,"sim."+i,{empty:1})}</div></details>`}).join("")}</div>
   <p class="fine">출격 코스트 ${cost} / 14${cost>14?' <span class="tag r">상한을 넘었습니다</span>':""}${SAVE.d?SAVE.d.party.map((p,i)=>` <button type="button" class="chip" data-act="party" data-i="${i}">세이브의 파티 ${i+1} 불러오기</button>`).join(""):' <a class="j" href="#save">내 세이브를 읽으면 파티를 그대로 불러올 수 있습니다</a>'}</p>`)}
  ${blk("상대",`<div class="ed"><label class="fd wide">지역이나 토벌 보스 <select id="s-cv" aria-label="상대">${caveOpts(gd?"":Q.cv)}<optgroup label="토벌 보스">${D.guild.map(x=>opt("g:"+x.id,`${x.n} (Lv ${x.lv})`,gd===x)).join("")}</optgroup></select></label></div>
   ${gd?'<p class="fine">길드 토벌은 5턴 동안 준 피해만큼 보스의 HP 가 깎입니다.</p>':`<div class="chips" role="group" aria-label="방식">${[["first","첫 도전",battles(c).length],["train","수련",c.w.length]].map(([k,n,ok])=>`<button type="button" class="chip" data-act="md" data-i="${k}" aria-pressed="${Q.md===k}"${ok?"":" disabled"}>${n}</button>`).join("")} <a class="j" href="#cave/${c.id}">${esc(c.n)} 자세히</a></div>`}`)}
  <div id="res" aria-live="polite"><section class="blk"><p class="muted">계산하는 중입니다…</p></section></div>`;
  $$("details.mb").forEach(d=>d.ontoggle=()=>{if(d.open){Q.op=+d.dataset.mb;$$("details.mb").forEach(x=>{if(x!==d)x.open=false})}else if(Q.op===+d.dataset.mb)Q.op=null});
  $("#s-cv").onchange=e=>{const v=e.target.value;if(v.startsWith("g:"))Q.gd=v.slice(2);else{Q.gd="";Q.cv=v}keep();sim()};
  if(us.length) setTimeout(()=>{if($("#res"))$("#res").innerHTML=gd?resGuild(us,gd):Q.md==="train"?resTrain(us,c):resFirst(us,c)},20); else $("#res").innerHTML=blk("결과",'<p class="muted">파티에 몬스터를 한 마리 이상 넣어 주세요.</p>');
}
const tone=x=>x>=.95?"g":x>=.6?"y":"r", again='<button type="button" class="chip" data-act="again">다시 돌리기</button>';
const memT=(us,r)=>tbl(["몬스터","살아남음","남은 HP","준 피해","받은 피해","회복"],us.map((u,i)=>[esc(MON[u.m].n),PC(r.live[i]),`${P1(r.left[i])} / ${G.stats(u).hp}`,P1(r.T[i].out),P1(r.T[i].in),r.T[i].heal?P1(r.T[i].heal):"-"]));
function resFirst(us,c){
  const N=1000,r=simFirst(us,c,N), q=retry(c), ro=q.n?simFirst(us,reCave(c),400).ok:1, step=r.fs.map((f,i)=>`<li>${f.b?'<span class="tag r">강적</span>':""}${f.n}${f.p<100?pct(f.p):""} <span class="muted">${r.lost[i]?`여기서 짐 ${PC(r.lost[i])}`:"여기서 지지 않음"}</span></li>`).join("");
  return blk("결과",`<p class="big ${tone(r.ok)}">성공 ${PC(r.ok)}</p><p>전투 ${r.fs.length}번을 이어서 ${nf(N)}번 돌렸습니다. 한 번에 평균 ${P1(r.turns)}턴이 걸립니다.${r.draw>.005?` 턴 제한으로 끝난 경우가 ${PC(r.draw)} 있습니다.`:""} ${again}</p>${lockOf(c).length?`<p>${lockTxt(c)} ${/필요/.test(lockTxt(c))?"잠긴 문이 있어서 열쇠가 없으면 전투를 이겨도 실패합니다. 성공률은 열쇠가 있을 때의 값입니다.":"잠긴 문을 열 수 있습니다."}</p>`:""}${memT(us,r)}<p>성공하면 경험치 ${nf(c.fx)}, 골드 약 ${nf(c.fg)}${us.length>1?` <span class="fine">(경험치는 살아남은 몬스터끼리 나눠 받습니다. 모두 살면 한 마리에 ${xpEach(c.fx,us.length)})</span>`:""}</p><p class="fine">못 깬 곳의 도전은 하루에 한 번입니다. 깬 뒤에 재탐험하면 강적이 나오지 않고 ${dur(c.ev.length*10)}이 걸립니다. ${q.n?`그때 성공은 ${PC(ro)}, 시간당 경험치 ${P1(q.x*ro)} (한 마리 ${P1(q.x*ro/us.length)}), 몬스터 카드 약 ${(q.k*ro).toFixed(1)}장입니다.`:"강적 말고는 전투가 없어서 경험치와 카드를 얻지 못합니다."}${c.w.length?` 수련은 무사할 때 시간당 경험치 ${P1(c.tx)} (한 마리 ${P1(c.tx/us.length)}), 카드 약 ${trainCards(c).toFixed(1)}장입니다.`:""}</p>`)+blk("전투 순서",`<ol>${step}</ol>`)+blk("한 판 보기",sample(us,r.fs));
}
function resTrain(us,c){
  const r=simTrain(us,c,400), bi=r.H.reduce((b,h,i)=>r.ex[i]/h>r.ex[b]/r.H[b]?i:b,0);
  const w=r.gs.map((g,i)=>[g.n,r.lost[i]]).sort((a,b)=>b[1]-a[1]);
  return blk("결과",`<p>${nf(r.N)}번 돌린 결과입니다. 수련 중에는 HP 와 MP 가 저절로 차지 않아서 길게 보낼수록 위험해집니다. ${again}</p>${tbl(["보내는 시간","무사히 끝남","경험치 합계","한 마리 몫","골드","한 마리 시간당"],r.H.map((h,i)=>[h+"시간",`<span class="tag ${tone(r.ok[i])}">${PC(r.ok[i])}</span>`,nf(Math.round(r.ex[i])),nf(Math.round(r.ex[i]/us.length)),nf(Math.round(r.go[i])),P1(r.ex[i]/h/us.length)]),bi)}<p>경험치만 보면 <b>${r.H[bi]}시간</b>씩 보내는 것이 가장 낫습니다. 몬스터 카드는 무사할 때 시간당 약 ${trainCards(c).toFixed(1)}장입니다.</p><p class="fine">경험치와 골드는 도중에 전멸하면 받지 못하는 것까지 넣은 평균입니다. 한 마리 몫은 모두 살아서 돌아왔을 때이고, 쓰러진 몬스터가 있으면 그 몫을 남은 몬스터가 나눠 받습니다.</p>`)+blk("만나는 적과 질 확률",`<ul>${w.map(([n,x])=>`<li>${n} <span class="muted">${x?`이 전투에서 짐 ${PC(x)}`:"지지 않음"}</span></li>`).join("")}</ul>`)+blk("한 판 보기",sample(us,[r.gs[Math.floor(Math.random()*r.gs.length)]]));
}
function resGuild(us,g){
  const N=1000,T=us.map(()=>({out:0,in:0,heal:0}));T.foe=0;const live=us.map(()=>0),left=us.map(()=>0),f=[{tl:5,b:1,e:g.e.map(foeU)}];let mn=1e9,mx=0;
  for(let i=0;i<N;i++){const b=T.foe,r=trip(us,f,{T}),d=T.foe-b;mn=Math.min(mn,d);mx=Math.max(mx,d);r.hp.forEach((h,j)=>{if(h>0){live[j]++;left[j]+=h}})}
  const av=T.foe/N,all=sum(g.e,"hp"); return blk("결과",`<p class="big">한 번에 평균 ${nf(Math.round(av))} 피해</p><p>${nf(N)}번 돌려 ${nf(mn)} ~ ${nf(mx)} 사이였습니다. 전체 HP ${nf(all)} 를 깎으려면 이런 파티가 약 ${nf(Math.ceil(all/Math.max(1,av)))}번 필요합니다. ${again}</p>${memT(us,{live:live.map(x=>x/N),left:left.map(x=>x/N),T:T.map(t=>({out:t.out/N,in:t.in/N,heal:t.heal/N}))})}`)+blk("한 판 보기",sample(us,f));
}
function sample(us,fs){
  const log=fs.map(()=>[]); const r=trip(us,fs,{log}); 
  return fold(r.ok?"이긴 판의 기록":r.res===2?"턴이 끝난 판의 기록":"진 판의 기록",log.map((L,i)=>L.length?`<h4>${fs.length>1?`${i+1}번째 전투`:"전투"}</h4>`+logTxt(L,us,fs[i].e):"").join(""));
}
function logTxt(L,us,es){
  const nm=i=>i>10?`<span class="fo">적 ${esc(MON[es[i-11].m].n)}${es.filter(e=>e.m===es[i-11].m).length>1?" "+"ABCDEF"[es.slice(0,i-10).filter(e=>e.m===es[i-11].m).length-1]:""}</span>`:`<b>${esc(MON[us[i-1].m].n)}</b>`, card=x=>esc((WEP[x]||ARM[x]||SK[x]||{n:x}).n);
  let t=-1,h="",line=""; const end=()=>{if(line)h+=`<li>${line}</li>`;line=""};
  for(const [n,k,a,b,v,x] of L){ if(n!==t){end();h+=(t>=0?"</ul>":"")+`<p class="tn">${n+1}턴</p><ul class="lg">`;t=n}
    if(k==="start"){end()} else if(k==="card"){end();line=a===b?`${nm(a)} ${card(x)}`:`${nm(a)} → ${nm(b)} ${card(x)}`} else if(k==="dmg") line+=` <span class="num">${v}</span>`; else if(k==="heal") line+=(line?"":nm(a))+` <span class="num">+${v}</span>`; else if(k==="dead") line+=` <span class="tag r">쓰러짐</span>`; else if(k==="inv") line+=" 효과 없음"; else if(k==="shield") line+=v?" (방패)":" 방패로 막음"; else if(k==="revive"){end();line=`${nm(a)} 다시 일어남`} else if(k==="sleep"){end();line=`${nm(a)} 잠들어 있음`} else if(k==="none"){end();line=`${nm(a)} 할 수 있는 행동이 없음`} }
  end(); return h+(t>=0?"</ul>":"");
}

/* ── 내 세이브 ── */
const upBox=()=>`<div class="up" id="up"><p><b>세이브 파일을 고르거나 여기로 끌어다 놓으세요.</b></p><p class="fine">휴대폰의 <code>Android/data/com.TownSoft.LostWorld2/files</code> 폴더를 통째로 고르거나, 그 폴더를 묶은 zip 이나 tar, 또는 그 안의 .data 파일들을 고르면 됩니다.</p>
  <p><label class="btn">파일 고르기<input type="file" id="f1" multiple></label> <label class="btn alt" id="fdl">폴더 고르기<input type="file" id="f2" webkitdirectory multiple></label></p><p class="fine">파일은 이 브라우저 안에서 읽습니다. 구글로 로그인했을 때만 읽은 내용을 내 계정에 저장합니다. 이용자 번호와 길드, 채팅 정보는 읽지 않습니다.</p><p id="um" role="status"></p></div>`;
/* 휴대폰에서 세이브 꺼내기 (adb) */
const APATH="/sdcard/Android/data/com.TownSoft.LostWorld2/files", howTo=()=>`<div class="how"><p class="fine">처음 한 번만 1번과 2번을 준비하면, 그 뒤로는 3번과 4번만 하면 됩니다. 안드로이드가 다른 앱의 폴더를 막아서 휴대폰만으로는 꺼낼 수 없고 PC 가 필요합니다.</p><ol>
  <li><b>PC 에 adb 를 설치합니다</b> <span class="muted">(한 번만)</span><pre>winget install --id Google.PlatformTools -e</pre><p class="fine">윈도의 PowerShell 이나 명령 프롬프트에 붙여 넣습니다. 설치한 뒤에는 창을 새로 열어야 <code>adb</code> 가 실행됩니다.</p></li>
  <li><b>휴대폰을 무선으로 연결합니다</b> <span class="muted">(PC 와 같은 와이파이)</span><p>휴대폰에서 설정, 개발자 옵션, 무선 디버깅을 켜고 「페어링 코드로 기기 페어링」을 누르면 IP 주소와 포트, 6자리 코드가 나옵니다. 아래 숫자를 그 값으로 바꿔 입력합니다.</p><pre>adb pair 192.168.0.10:41234 123456</pre><p>연결됐는지 확인합니다. 목록에 <code>device</code> 라고 나오면 됩니다.</p><pre>adb devices</pre>
   ${fold("개발자 옵션이 안 보일 때","<p>설정, 휴대전화 정보, 소프트웨어 정보에서 「빌드번호」를 7번 연달아 누르면 설정 맨 아래에 개발자 옵션이 생깁니다. 갤럭시가 아니면 메뉴 이름이 조금 다를 수 있습니다.</p>")}
   ${fold("목록에 휴대폰이 안 나올 때",'<p>무선 디버깅 화면에 적힌 IP 주소와 포트로 직접 연결합니다. 페어링 창의 포트와는 다른 숫자입니다.</p><pre>adb connect 192.168.0.10:38099</pre><p>그래도 안 되면 VPN 이나 광고 차단 앱을 끄고, PC 와 휴대폰이 같은 와이파이인지 확인합니다. 휴대폰을 다시 켜거나 무선 디버깅을 껐다 켜면 포트가 바뀝니다.</p>')}</li>
  <li><b>세이브를 받습니다</b><pre>adb pull ${APATH}</pre><p class="fine">명령을 입력한 폴더 안에 <code>files</code> 폴더가 생깁니다. 전에 받은 <code>files</code> 폴더가 있으면 먼저 지우세요. 그대로 덮어 받으면 이미 판 장비까지 남아서 가진 것으로 나옵니다.</p>
   ${fold("Permission denied 라고 나오며 멈출 때",`<p>게임이 강제로 종료된 적이 있으면 읽을 수 없는 기록 파일이 섞여 멈출 수 있습니다. 필요한 폴더만 따로 받으면 됩니다.</p><pre>mkdir lw2save\n${["Monster","Card","Party","Building","Job","Map"].map(x=>`adb pull ${APATH}/${x} lw2save`).join("\n")}</pre><p>이때는 <code>lw2save</code> 폴더를 고릅니다.</p>`)}</li>
  <li><b>위의 「폴더 고르기」로 <code>files</code> 폴더를 고릅니다</b><p class="fine">브라우저가 업로드할지 물어도 파일은 이 브라우저 안에서만 읽습니다. 구글로 로그인해 두면 다른 기기에서는 파일 없이 볼 수 있습니다.</p></li></ol></div>`;
/* 구글 계정: 나중에 읽은 세이브가 이긴다 */
const CL={t:"",bad:0}, cTell=(t,bad)=>{CL.t=t;CL.bad=bad?1:0;const e=$("#cm");if(e){e.textContent=t;e.className=bad?"warn":"fine"}};
const cErr=e=>e instanceof TypeError?"인터넷 연결을 확인해 주세요":e.message;
async function cPush(){ if(!SAVE.d) return; cTell("구글 계정에 저장하는 중입니다"); try{await LW2Cloud.put(SAVE.d);cTell("구글 계정에 저장했습니다")}catch(e){cTell(cErr(e),1);if(!LW2Cloud.signedIn()&&location.hash.startsWith("#save"))save()} }
async function cPull(){ cTell("구글 계정에서 불러오는 중입니다"); try{ const r=await LW2Cloud.get(); if(r&&r.mon&&(!SAVE.d||r.at>SAVE.d.at)){SAVE.d=r;LW2Save.store(r);CL.t="구글 계정의 세이브를 불러왔습니다";CL.bad=0;const t=location.hash.slice(1).split("/")[0];if(t==="save")save();else if(t==="sim"||t==="calc")V[t]()} else if(SAVE.d&&(!r||r.at<SAVE.d.at)) await cPush(); else cTell(r?"구글 계정과 같은 세이브입니다":"구글 계정에 저장된 세이브가 아직 없습니다"); }catch(e){cTell(cErr(e),1);if(!LW2Cloud.signedIn()&&location.hash.startsWith("#save"))save()} }
const cloudBox=()=>LW2Cloud.can?blk("구글 계정",LW2Cloud.signedIn()?`<p>${esc(LW2Cloud.email())} <span class="muted">에 저장됩니다. 다른 기기에서 로그인하면 같은 세이브가 보입니다.</span></p><p><button type="button" class="chip" data-act="gpull">지금 맞추기</button> <button type="button" class="chip" data-act="gout">로그아웃</button> <span class="fine">로그아웃하면 이 기기의 세이브는 지워지고 계정에는 남습니다.</span></p><p id="cm" role="status" class="${CL.bad?"warn":"fine"}">${esc(CL.t)}</p>`:`<p>로그인하면 세이브를 계정에 저장해 다른 기기에서도 볼 수 있습니다.</p><p><button type="button" class="btn" data-act="gin">구글로 로그인</button></p><p id="cm" role="status" class="${CL.bad?"warn":"fine"}">${esc(CL.t)}</p>`):blk("구글 계정",'<p class="fine">파일로 연 도감에서는 로그인할 수 없습니다. <a class="j" href="https://sryanius.github.io/lw2-codex/#save">온라인 도감</a>에서 로그인해 주세요.</p>');
function bindUp(){
  const go=async fs=>{const say=t=>{$("#um").textContent=t};if(!fs.length)return;say("읽는 중입니다");try{SAVE.d=await LW2Save.read(fs,say);save();if(LW2Cloud.signedIn())cPush()}catch(e){$("#um").innerHTML=`<span class="warn">${esc(e.message)}</span>`}};
  $("#f1").onchange=e=>go([...e.target.files]); $("#f2").onchange=e=>go([...e.target.files]); if(!("webkitdirectory" in document.createElement("input"))||matchMedia("(pointer:coarse)").matches) $("#fdl").hidden=true;
  const u=$("#up"); u.ondragover=e=>{e.preventDefault();u.classList.add("on")}; u.ondragleave=()=>u.classList.remove("on"); u.ondrop=e=>{e.preventDefault();u.classList.remove("on");go([...e.dataTransfer.files])};
}
function save(){
  const S=SAVE.d; if(!S){ $("#out").innerHTML=`<p class="lede" style="margin-top:16px">세이브를 읽으면 가진 몬스터의 실제 능력치와 지금 파티로 이길 수 있는 지역을 보여 줍니다. 계산기와 시뮬에서도 바로 불러올 수 있습니다.</p>${upBox()}${cloudBox()}${blk("휴대폰에서 세이브 꺼내는 법 (adb)",howTo())}`; bindUp(); return; }
  const my=mine(), us=my.map(saveUnit), own=new Set(my.map(x=>x.m)), caves=S.map.flatMap(m=>m.caves).filter(c=>CAVE[c[0]]), clr=caves.filter(c=>c[1]).map(c=>CAVE[c[0]]), todo=caves.filter(c=>!c[1]).map(c=>CAVE[c[0]]);
  const worn=new Set(my.flatMap(x=>x.eq.map(e=>e[1]))), free=Object.entries(S.card).filter(([i,c])=>!worn.has(i)&&(c.t==="w"?WEP:ARM)[c.id]).map(x=>x[1]);
  const up=x=>{const m=MON[x.m],g=D.grow[m.gr+"_"+m.r];return x.l>=m.mx?null:[g.need[x.l],g.gold[x.l-1]]};
  $("#out").innerHTML=`<div class="stt sum">${[["몬스터",`${own.size} / ${openN(D.mon)}`],["클리어한 지역",`${clr.length} / ${openN(D.cave)}`],["직업",`${S.job.length} / ${openN(D.job)}`],["장비",Object.keys(S.card).length]].map(([k,v])=>`<div><em>${k}</em><b>${v}</b></div>`).join("")}</div>
   ${S.party.map((p,i)=>{const a=partyOf(p);return a.length?blk(`파티 ${i+1}`,`<div class="foe">${a.map(u=>`<span>${pic(MON[u.m].i)}</span>`).join("")}</div><p>${a.map(u=>`${lM(u.m)} <span class="muted">Lv ${u.l}</span>`).join(", ")}</p><p class="fine">출격 코스트 ${a.reduce((q,u)=>q+MON[u.m].pt,0)} / 14 <button type="button" class="chip" data-act="tosim" data-i="${i}">이 파티로 시뮬</button> <button type="button" class="chip" data-act="scan" data-i="${i}">갈 수 있는 지역 찾기</button></p><div id="sc${i}">${SCN[i]&&SCN[i].at===S.at?SCN[i].h:""}</div>`):""}).join("")}
   ${planBox()}
   <details class="mf"><summary><h2>몬스터<small>${my.length}마리</small></h2></summary><div class="list">${my.map((x,i)=>{const u=us[i],s=G.stats(u),n=up(x),m=MON[x.m];return `<div class="item"><details class="mb plain"><summary>${pic(m.i)}<span class="nm"><b>${rk(m.r)}${esc(m.n)} Lv ${x.l}</b><span class="sub">${uLine(u)}</span><span class="sub num">HP ${s.hp}${s.mp?" · MP "+s.mp:""} · ATK ${s.atk} · DEF ${s.def}${s.mag?" · MAG "+s.mag:""}${s.heal?" · HEAL "+s.heal:""} · RES ${s.res} · SPD ${s.spd}</span><span class="sub">${n?`다음 레벨 카드 ${x.own} / ${n[0]}장${x.own>=n[0]?` <span class="tag g">카드 충분, ${nf(n[1])} 골드</span>`:""}`:"최대 레벨"}</span></span></summary><div class="in">${statBox(u)}<dl class="dgrid">${cell("장비",u.c.map(c=>linkOf(c[0],c[1])+(c[2]?` <span class="fine">${enTxt(c[2])}</span>`:"")).join("<br>")||"없음",1)}${cell("직업",x.jobs.filter(j=>JOB[j[0]]).map(j=>`${lJ(j[0])} Lv ${j[1]}${j[1]<20?` <span class="fine">경험치 ${nf(j[2])} / ${nf(JOB[j[0]].ex[j[1]-1])}</span>`:""}`).join("<br>"),1)}${cell("모은 카드",x.got+"장")}</dl><p><a class="j" href="#mon/${m.id}">도감에서 보기</a> · <button type="button" class="chip" data-act="tocalc" data-i="${x.id}">계산기로</button></p></div></details></div>`}).join("")}</div></details>
   ${blk("건물",S.bld.filter(b=>BLD[b.id]).map(b=>`${lB(b.id)} <span class="muted">Lv ${b.l}${b.up?" (레벨업 중)":""}</span>`).join(", "))}
   ${blk("안 쓰는 장비",free.length?`<p>${free.map(c=>linkOf(c.t,c.id)+(c.en.length?` <span class="fine">${enTxt(Object.fromEntries(c.en))}</span>`:"")).join(", ")}</p>`:"")}
   ${blk("지역",(todo.length?fold(`발견했지만 아직 클리어하지 않은 곳 ${todo.length}곳: 파티별 성공률`,frTable(todo.sort((a,b)=>a.lv-b.lv)),1):"")+(clr.length?fold(`클리어한 곳 ${clr.length}곳: 수련을 몇 시간까지 보낼 만한지`,trTable(clr.sort((a,b)=>a.lv-b.lv))):""))}
   ${cloudBox()}${blk("세이브 바꾸기",`<p class="fine">${new Date(S.at).toLocaleString("ko-KR")} 에 읽은 내용이며 ${LW2Cloud.signedIn()?"이 브라우저와 구글 계정에":"이 브라우저에만"} 남아 있습니다.${S.bad?` 읽지 못한 파일이 ${S.bad}개 있습니다.`:""} <button type="button" class="chip" data-act="wipe">${LW2Cloud.signedIn()?"이 기기와 계정에서 지우기":"지우기"}</button></p>${upBox()}${fold("휴대폰에서 세이브 꺼내는 법 (adb)",howTo())}`)}`;
  bindUp();
}
/* 내 세이브의 지역 이름은 지도의 그 자리로 잇고, 시뮬은 옆에 따로 둔다 */
const mC=c=>`<a class="j" href="#map/${c.id}">${esc(c.n)}</a>`, simL=(c,at)=>` <a class="j fine" href="#sim/${c.id}" ${at}>시뮬</a>`;
/* 갈 수 있는 지역 찾기의 결과. 지도에 다녀와도 남긴다 */
const SCN={};
function scan(i){
  const box=$("#sc"+i), us=partyOf(SAVE.d.party[i]), cs=SAVE.d.map.flatMap(m=>m.caves).filter(c=>CAVE[c[0]]); box.innerHTML='<p class="muted">계산하는 중입니다…</p>';
  const A=cs.filter(c=>!c[1]&&battles(CAVE[c[0]]).length).map(c=>CAVE[c[0]]).sort((a,b)=>a.lv-b.lv), B=cs.filter(c=>c[1]&&CAVE[c[0]].w.length).map(c=>CAVE[c[0]]), ra=[],rb=[],rc=[]; let k=0;
  const tick=()=>{ if(!document.contains(box)) return; const t=performance.now(); while(performance.now()-t<40&&k<A.length+B.length){ if(k<A.length) ra.push([A[k],simFirst(us,A[k],200).ok]); else {const c=B[k-A.length],r=simTrain(us,c,60,2),j=r.H.indexOf(2);rb.push([c,r.ok[j],r.ex[j]/2]);const e=retry(c);if(e.n){const q=simFirst(us,reCave(c),60);rc.push([c,q.ok,e.x*q.ok])}} k++ }
    if(k<A.length+B.length){box.innerHTML=`<p class="muted">계산하는 중입니다… ${k} / ${A.length+B.length}</p>`;return setTimeout(tick,0)}
    rb.sort((x,y)=>y[2]-x[2]); rc.sort((x,y)=>y[2]-x[2]); box.innerHTML=(ra.length?`<p style="margin-top:10px"><b>아직 클리어하지 않은 곳의 성공률</b></p>`+tbl(["지역","Lv","성공","보상"],ra.sort((x,y)=>y[1]-x[1]||x[0].lv-y[0].lv).map(([c,x])=>[mC(c)+simL(c,`data-first="${i}"`),c.lv,`<span class="tag ${tone(x)}">${PC(x)}</span>`,lockTxt(c)+rewards(c)||"-"])):"")+(rc.length?`<p style="margin-top:10px"><b>재탐험으로 경험치가 많은 곳</b> <span class="fine">(깬 곳에는 강적이 나오지 않아 수련보다 적습니다)</span></p>`+tbl(["지역","Lv","걸리는 시간","성공","시간당 경험치 (한 마리)"],rc.slice(0,8).map(([c,x,e])=>[mC(c)+simL(c,`data-first="${i}"`),c.lv,dur(c.ev.length*10),`<span class="tag ${tone(x)}">${PC(x)}</span>`,`${P1(e)} (${P1(e/us.length)})`])):"")+(rb.length?`<p style="margin-top:10px"><b>2시간 수련으로 경험치가 많은 곳</b></p>`+tbl(["지역","Lv","무사히 끝남","시간당 경험치 (한 마리)"],rb.slice(0,8).map(([c,x,e])=>[mC(c)+simL(c,`data-train="${i}"`),c.lv,`<span class="tag ${tone(x)}">${PC(x)}</span>`,`${P1(e)} (${P1(e/us.length)})`])):"")+'<p class="fine">한 곳에 200번(수련은 60번)씩 돌린 어림값입니다. 이름을 누르면 지도에서 위치를 보여 주고, 「시뮬」을 누르면 자세히 돌립니다.</p>'; SCN[i]={at:SAVE.d.at,h:box.innerHTML}; };
  setTimeout(tick,20);
}

/* ── 카드 모으기 추천 ── */
const H12=[1,2,3,4,5,6,7,8,9,10,11,12], SAFE=.9, PLAN={key:"",r:null,no:0};
function planInit(){const S=SAVE.d;if(PL.planAt!==S.at||!PL.plan){PL.plan=S.party.map(p=>[0,1,2,3].map(i=>p.ids[i]||null));PL.planAt=S.at} PL.cap=PL.cap||8}
const planUs=p=>PL.plan[p].map(i=>SAVE.d.mon.find(x=>x.id===i)).filter(x=>x&&MON[x.m]).map(saveUnit), planKey=()=>JSON.stringify([PL.planAt,PL.plan]), pickKey=()=>planKey()+"|"+(PL.pm||"");
/* 카드를 모을 몬스터 고르기: 내 몬스터, 그리고 깬 지역의 수련에 나오지만 아직 없는 몬스터 */
function pickOpts(){ const my=mine().filter((x,i,a)=>a.findIndex(y=>y.m===x.m)===i), has=new Set(my.map(x=>x.m)), no=[...new Set(knownCaves().filter(c=>c[1]).flatMap(c=>Object.keys(drops(CAVE[c[0]]))))].filter(m=>!has.has(m)).map(m=>MON[m]).sort((a,b)=>a.r-b.r||a.n.localeCompare(b.n)); if(PL.pm&&!MON[PL.pm]) PL.pm="";
  return opt("","모든 몬스터 (오래 걸림)",!PL.pm)+`<optgroup label="내 몬스터">${my.map(x=>opt(x.m,`${MON[x.m].n} Lv ${x.l}`,x.m===PL.pm)).join("")}</optgroup>`+(no.length?`<optgroup label="아직 없는 몬스터">${no.map(m=>opt(m.id,m.n,m.id===PL.pm)).join("")}</optgroup>`:""); }
const safeH=(ok,cap)=>{let h=0;while(h<cap&&ok[h]>=SAFE)h++;return h};
function planBox(){
  planInit(); const o=id=>opt("","빈 자리",!id)+mine().map(x=>opt(x.id,`${MON[x.m].n} Lv ${x.l}`,x.id===id)).join("");
  return blk("파티 짜기와 추천",`<p class="fine">구성을 바꿔 가며 추천을 받을 수 있습니다. 다른 파티에 있는 몬스터를 고르면 서로 자리를 바꿉니다. 게임에는 영향을 주지 않습니다.</p>
   ${PL.plan.map((a,p)=>`<div class="fd wide"><span>파티 ${p+1} <span class="fine">(출격 코스트 ${planUs(p).reduce((q,u)=>q+MON[u.m].pt,0)} / 14)</span></span><div class="ps">${a.map((id,i)=>`<select id="pl-${p}-${i}" data-pl="${p}.${i}" aria-label="파티 ${p+1}의 ${i+1}번째">${o(id)}</select>`).join("")}</div></div>`).join("")}
   <p style="margin-top:10px"><button type="button" class="chip" data-act="planreset">세이브의 구성으로</button></p>
   <h4>카드 모으기 좋은 수련</h4><p class="fine">깬 지역의 수련을 파티마다 돌려 보고, 성공률이 90% 아래로 떨어지지 않는 시간과 모이는 카드를 알려 줍니다. 몬스터를 고르면 그 카드가 나오는 지역만 계산해서 빠릅니다.</p>
   <p><label class="fine">모을 몬스터 <select id="pl-mon">${pickOpts()}</select></label> <button type="button" class="btn" data-act="plan">추천 받기</button> <label class="fine">한 번에 보낼 시간 <select id="pl-cap">${[2,4,6,8,10,12].map(h=>opt(h,h+"시간까지",h===PL.cap)).join("")}</select></label></p><div id="plo" aria-live="polite">${PLAN.r&&PLAN.key===pickKey()?planOut():""}</div>
   ${fitBox()}`);
}
function planCalc(){
  const box=$("#plo"), key=pickKey(), pm=PL.pm||"", no=++PLAN.no, P=PL.plan.map((_,p)=>planUs(p)), cs=SAVE.d.map.flatMap(m=>m.caves).filter(c=>c[1]&&CAVE[c[0]]&&CAVE[c[0]].w.length).map(c=>({c:CAVE[c[0]],d:drops(CAVE[c[0]]),ok:[]})).filter(x=>!pm||x.d[pm]);
  if(!cs.length&&!pm){box.innerHTML='<p class="muted">아직 수련을 보낼 수 있는 지역이 없습니다.</p>';return}
  const jobs=[]; cs.forEach(x=>P.forEach((us,p)=>{x.ok[p]=H12.map(()=>0);if(us.length)jobs.push([x,p,40])})); let k=0, second=false, all=jobs.length;
  /* 먼저 모두 40번씩 훑고, 추천에 나올 만한 곳만 300번씩 다시 돌린다. 몬스터를 골랐으면 파티마다 그 카드가 많이 모일 곳만 다시 돌린다 */
  const pickAgain=()=>{if(pm) return P.flatMap((us,p)=>us.length?cs.map(x=>[x.d[pm]*safeH(x.ok[p].map(v=>v+.05),PL.cap),x]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,8).map(q=>[q[1],p,300]):[]); const s=new Set(), own=[...new Set(mine().map(x=>x.m))]; for(const cap of [2,4,6,8,10,12]) P.forEach((us,p)=>{ if(!us.length)return; const h=x=>Math.min(cap,safeH(x.ok[p].map(v=>v+.05),12)), top=(f,n)=>cs.map(x=>[f(x)*h(x),x]).filter(q=>q[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,n).forEach(q=>s.add(cs.indexOf(q[1])+"."+p)); top(x=>Object.values(x.d).reduce((a,b)=>a+b,0),6); own.forEach(m=>top(x=>x.d[m]||0,3)) }); return [...s].map(q=>{const [i,p]=q.split(".");return [cs[+i],+p,300]})};
  const tick=()=>{ if(no!==PLAN.no||!document.contains(box)) return; const t=performance.now(); while(performance.now()-t<40&&k<jobs.length){const [x,p,n]=jobs[k++];x.ok[p]=simTrain(P[p],x.c,n,H12).ok}
    if(k>=jobs.length&&!second){second=true;jobs.push(...pickAgain())}
    if(k<jobs.length){box.innerHTML=`<p class="muted">${pm?`${esc(MON[pm].n)} 카드가 나오는 ${cs.length}곳을 `:""}파티마다${pm?"":" 수련을"} 돌려 보는 중입니다… ${second?Math.round(30+70*(k-all)/(jobs.length-all)):Math.round(30*k/all)}%</p>`;return setTimeout(tick,0)}
    PLAN.key=key;PLAN.r=cs;PLAN.m=pm;box.innerHTML=planOut(); };
  box.innerHTML='<p class="muted">계산하는 중입니다…</p>'; setTimeout(tick,20);
}
/* 고른 몬스터 하나: 카드가 나오는 깬 지역을 파티마다 견준다 */
function planOne(){
  const id=PLAN.m, m=MON[id], cap=PL.cap, x=mine().find(x=>x.m===id), need=x&&x.l<m.mx?D.grow[m.gr+"_"+m.r].need[x.l]:0, lack=x?Math.max(0,need-x.own):0, cnt=n=>n<.95?P1(n):Math.round(n), ps=PL.plan.map((_,p)=>p).filter(p=>planUs(p).length);
  const L=PLAN.r.map(q=>{const hs=PL.plan.map((_,p)=>ps.includes(p)?safeH(q.ok[p],cap):0),h=Math.max(...hs);return {q,hs,h,p:hs.indexOf(h),n:q.d[id]*h}}), A=L.filter(b=>b.h).sort((a,b)=>b.n-a.n||b.q.c.tg-a.q.c.tg), B=L.filter(b=>!b.h).sort((a,b)=>Math.max(...ps.map(p=>b.q.ok[p][0]))-Math.max(...ps.map(p=>a.q.ok[p][0]))||a.q.c.lv-b.q.c.lv);
  const cell=(b,p)=>{const ok=b.q.ok[p],h=b.hs[p];return h?`<b>${h}시간, ${cnt(b.q.d[id]*h)}장</b><br><span class="fine">성공 ${PC(ok[h-1])}</span>`:`<span class="muted">위험</span><br><span class="fine">1시간 ${PC(ok[0])}</span>`}, tb=a=>tbl(["지역",...ps.map(p=>"파티 "+(p+1))],a.map(b=>[`${mC(b.q.c)} <span class="muted">Lv ${b.q.c.lv}</span>${simL(b.q.c,`data-plan="${b.h?b.p:ps[0]}"`)}<br><span class="fine">시간당 ${b.q.d[id].toFixed(2)}장, ${nf(Math.round(b.q.c.tg))}골드</span>`,...ps.map(p=>cell(b,p))]));
  const b=A[0], found=new Set(knownCaves().map(c=>c[0])), here=new Set(PLAN.r.map(q=>q.c.id)), nx=(trainAt[id]||[]).map(a=>CAVE[a[0]]).filter(c=>!here.has(c.id)&&!c.soon).sort((p,q)=>found.has(q.id)-found.has(p.id)||p.lv-q.lv)[0];
  return `<h4>${lM(id)} 카드 모으기 좋은 곳</h4><p>${x?`Lv ${x.l}, ${need?`카드 ${x.own} / ${need}장`:"최대 레벨"}${need&&!lack?' <span class="tag g">레벨업 가능</span>':""}`:"아직 없는 몬스터입니다."}${b?`<br><b>${mC(b.q.c)}</b>에 ${b.h}시간 보내면 약 ${cnt(b.n)}장 모입니다. <span class="muted">(파티 ${ps.filter(p=>b.hs[p]===b.h).map(p=>p+1).join(", ")})</span>${lack?` 다음 레벨까지 ${lack}장 남아 약 ${Math.ceil(lack/b.n)}번 걸립니다.`:""}`:PLAN.r.length?"<br>지금 파티로는 1시간도 안심하고 보낼 곳이 없습니다.":"<br>깬 지역의 수련에서는 나오지 않습니다."}</p>`+(A.length?tb(A.slice(0,10)):"")+(A.length>10?fold(`그 밖에 보낼 수 있는 곳 ${A.length-10}곳`,tb(A.slice(10))):"")+(B.length?fold(`모든 파티가 1시간도 위험한 곳 ${B.length}곳`,tb(B),!A.length):"")+
   (nx?`<p class="fine">다음으로 모을 수 있게 될 곳은 ${mC(nx)} (Lv ${nx.lv}) 입니다. ${found.has(nx.id)?"깨면":"발견해 깨면"} 수련을 보낼 수 있습니다.</p>`:"")+'<p class="fine">카드 수는 평균이라 몇 장씩 오르내립니다. 도중에 전멸하면 보상을 받지 못합니다. 지역 이름을 누르면 지도에서 위치를, 「시뮬」을 누르면 시간별 성공률을 볼 수 있습니다.</p>';
}
function planOut(){
  if(PLAN.m) return planOne();
  const cs=PLAN.r, cap=PL.cap, np=PL.plan.length, tot=x=>Object.values(x.d).reduce((a,b)=>a+b,0), go=(x,p)=>mC(x.c)+simL(x.c,`data-plan="${p}"`), cnt=n=>n<.95?P1(n):Math.round(n);
  const pt=PL.plan.map((_,p)=>{ if(!planUs(p).length) return ""; const a=cs.map(x=>[x,safeH(x.ok[p],cap)]).filter(q=>q[1]).sort((q,w)=>tot(w[0])*w[1]-tot(q[0])*q[1]).slice(0,5);
    return `<h4>파티 ${p+1}: 카드가 많이 모이는 곳</h4>`+(a.length?tbl(["지역","보낼 시간","성공","카드","누구 카드"],a.map(([x,h])=>[go(x,p),h+"시간",`<span class="tag ${tone(x.ok[p][h-1])}">${PC(x.ok[p][h-1])}</span>`,"약 "+cnt(tot(x)*h)+"장",Object.entries(x.d).sort((q,w)=>w[1]-q[1]).slice(0,3).map(([m,d])=>`${esc(MON[m].n)} ${cnt(d*h)}`).join(", ")])):'<p class="muted">1시간도 안심하고 보낼 곳이 없습니다.</p>') }).join("");
  const seen=new Set(), my=mine().filter(x=>!seen.has(x.m)&&seen.add(x.m)), found=new Set(SAVE.d.map.flatMap(m=>m.caves).map(c=>c[0]));
  const mt=my.map(x=>{ const m=MON[x.m], g=D.grow[m.gr+"_"+m.r], need=x.l<m.mx?g.need[x.l]:0, lack=Math.max(0,need-x.own), here=cs.filter(q=>q.d[x.m]), best=here.map(q=>{const hs=PL.plan.map((_,p)=>planUs(p).length?safeH(q.ok[p],cap):0),h=Math.max(...hs);return {q,hs,h,p:hs.indexOf(h),n:q.d[x.m]*h}}).filter(b=>b.h).sort((a,b)=>b.n-a.n).slice(0,3);
    const st=need?`카드 ${x.own} / ${need}장`:"최대 레벨", b=best[0], head=`<b>${esc(m.n)} Lv ${x.l}</b> <span class="muted">${st}</span>${need&&!lack?' <span class="tag g">레벨업 가능</span>':""}`;
    if(b) return fold(`${head}<br><span class="fine">${esc(b.q.c.n)}에 파티 ${b.p+1}로 ${b.h}시간, 약 ${cnt(b.n)}장${lack?` (다음 레벨까지 ${lack}장, 약 ${Math.ceil(lack/b.n)}번)`:""}</span>`,tbl(["지역","시간당",...PL.plan.map((_,p)=>"파티 "+(p+1))],best.map(q=>[go(q.q,q.p),q.q.d[x.m].toFixed(1)+"장",...q.hs.map(h=>h?`${h}시간, ${cnt(q.q.d[x.m]*h)}장`:'<span class="muted">위험</span>')])));
    const nx=(trainAt[x.m]||[]).map(a=>CAVE[a[0]]).filter(c=>!here.some(q=>q.c===c)&&!c.soon).sort((p,q)=>p.lv-q.lv||found.has(q.id)-found.has(p.id))[0];
    return `<div class="step">${head}<br><span class="fine">${here.length?"깬 지역에서는 1시간도 위험합니다.":"깬 지역의 수련에서는 나오지 않습니다."}${nx?` ${mC(nx)} (Lv ${nx.lv})${found.has(nx.id)?"를 깨면":"를 발견해 깨면"} 모을 수 있습니다.`:""}</span></div>`; }).join("");
  return `${pt}<h4>내 몬스터마다 카드 모으기 좋은 곳</h4>${mt}<p class="fine">카드 수는 평균이라 몇 장씩 오르내립니다. 도중에 전멸하면 보상을 받지 못합니다. 지역 이름을 누르면 지도에서 위치를, 「시뮬」을 누르면 시간별 성공률을 볼 수 있습니다.</p>`;
}

/* ── 지역마다 내 파티로 수련을 몇 시간까지 보낼 만한지 ── */
const TRN={key:"",m:{},f:{},no:0}, trOk=(id,p,N)=>{const k=planKey();if(TRN.key!==k){TRN.key=k;TRN.m={};TRN.f={}} const q=id+"."+p,o=TRN.m[q];return o&&o.N>=N?o:TRN.m[q]={N,ok:simTrain(planUs(p),CAVE[id],N,H12).ok}};
/* 지역 상세: 자리를 먼저 그리고 나서 채운다 */
function caveMine(c){
  if(!SAVE.d||!SAVE.d.party) return ""; planInit(); if(!PL.plan.some((_,p)=>planUs(p).length)) return "";
  setTimeout(()=>{ const box=document.querySelector(`[data-mine="${c.id}"]`); if(!box) return; const cl=knownCaves().find(x=>x[0]===c.id), done=cl&&cl[1], go=done?reCave(c):c, ps=PL.plan.map((_,p)=>p).filter(p=>planUs(p).length), out=[]; const next=()=>{ if(!document.contains(box)) return; if(out.length<ps.length){ const p=ps[out.length], us=planUs(p), first=battles(go).length?simFirst(us,go,300).ok:null; let t='<span class="muted">없음</span>'; if(c.w.length){const ok=trOk(c.id,p,300).ok,h=safeH(ok,12); t=h?`<b>${h}시간까지</b> <span class="fine">(성공 ${PC(ok[h-1])}${h<12?`, ${h+1}시간이면 ${PC(ok[h])}`:""})</span>`:`<span class="muted">위험</span> <span class="fine">(1시간 성공 ${PC(ok[0])})</span>`}
      out.push(`<div class="step"><b>파티 ${p+1}</b> <span class="fine">${us.map(u=>esc(MON[u.m].n)).join(", ")}</span><br>수련 ${t}${first==null?"":`<br>${done?"재탐험 성공":"모험 성공"} <span class="tag ${tone(first)}">${PC(first)}</span>`}</div>`); return setTimeout(next,0); }
    box.innerHTML=out.join("")+`<p class="fine">수련 시간은 90% 넘게 무사한 시간입니다. ${done?"":"수련은 이 지역을 깬 뒤에 보낼 수 있습니다. "}구성은 <a class="j" href="#save">내 세이브</a>의 「파티 짜기와 추천」에서 바꿀 수 있습니다.</p>`; }; next(); },20);
  return blk("내 파티로 갈 만한지",`<div data-mine="${c.id}"><p class="muted">계산하는 중입니다</p></div>`);
}
const frOk=(id,p)=>{const k=planKey();if(TRN.key!==k){TRN.key=k;TRN.m={};TRN.f={}} const q=id+"."+p;return TRN.f[q]??(TRN.f[q]=simFirst(planUs(p),CAVE[id],200).ok)};
/* 내 세이브의 지역 목록: 펼칠 때 계산한다 */
const frTable=todo=>{planInit();const ps=PL.plan.map((_,p)=>p).filter(p=>planUs(p).length);return `<p class="fine">파티마다 모험에 성공할 확률입니다. 구성은 위의 「파티 짜기와 추천」에서 바꿀 수 있고, 장비는 세이브에 끼워 둔 것으로 계산합니다.</p>`+tbl(["지역",...ps.map(p=>"파티 "+(p+1))],todo.map(c=>[`${mC(c)} <span class="muted">Lv ${c.lv}</span>${lockTxt(c)||rewards(c)?`<br>${lockTxt(c)} ${rewards(c)}`:""}`,...ps.map(p=>battles(c).length?`<span data-fr="${c.id}.${p}" class="muted">…</span>`:'<span class="muted">전투 없음</span>')]))};
const trTable=clr=>{planInit();const ps=PL.plan.map((_,p)=>p).filter(p=>planUs(p).length);return `<p class="fine">파티마다 수련을 90% 넘게 무사히 마치는 시간입니다. 12시간까지 계산합니다. 지역 이름을 누르면 지도에서 위치와 자세한 성공률이 나옵니다.</p>`+tbl(["지역",...ps.map(p=>"파티 "+(p+1))],clr.map(c=>[`${mC(c)} <span class="muted">Lv ${c.lv}</span>`,...ps.map(p=>c.w.length?`<span data-tr="${c.id}.${p}" class="muted">…</span>`:'<span class="muted">수련 없음</span>')]))};
function trFill(){
  const no=++TRN.no, L=[...document.querySelectorAll("details[open] [data-tr],details[open] [data-fr]")]; L.forEach(e=>{e.textContent="…";e.className="muted"}); let k=0;
  const tick=()=>{ const t=performance.now(); while(k<L.length&&performance.now()-t<40){ const e=L[k++]; if(no!==TRN.no||!document.contains(e)) return; if(e.dataset.fr){const [id,p]=e.dataset.fr.split("."),x=frOk(id,+p);e.textContent=PC(x);e.className="tag "+tone(x);continue} const [id,p]=e.dataset.tr.split("."), h=safeH(trOk(id,+p,120).ok,12); e.textContent=h?h+"시간":"위험"; e.className=h>=6?"tag g":h>=2?"tag y":h?"tag r":"muted"; } if(k<L.length) setTimeout(tick,0) }; setTimeout(tick,20);
}
document.addEventListener("toggle",e=>{if(e.target.open&&e.target.querySelector&&e.target.querySelector("[data-tr],[data-fr]"))trFill()},true);

/* ── 장비 맞추기 ── */
const FIT={key:"",r:null,no:0}, fitKey=p=>JSON.stringify([PL.planAt,p,PL.plan[p],PL.ft||"",(PL.ft||"")[0]==="t"?PL.cap:0,!!PL.fal]);
const knownCaves=()=>SAVE.d.map.flatMap(m=>m.caves).filter(c=>CAVE[c[0]]), fitGoal=(id,md)=>{const c=CAVE[id];return {c,md,fs:md==="t"?{gs:groupsOf(c),h:PL.cap,id}:battles(c).map(fightOf)}};
function fitBox(){
  const a=knownCaves().map(c=>[CAVE[c[0]],c[1]]).sort((x,y)=>x[0].lv-y[0].lv), g=(lb,md,l)=>l.length?`<optgroup label="${lb}">${l.map(([c])=>opt(md+":"+c.id,`${c.n} Lv ${c.lv}`,PL.ft===md+":"+c.id)).join("")}</optgroup>`:"", r=FIT.r;
  return `<h4>장비 맞추기</h4><p class="fine">가진 장비와 배운 마법을 바꿔 보며 성공률이 오르는 조합을 찾습니다. 상점에서는 방패와 투구처럼 함께 사야 좋아지는 것까지 따져서, 효과가 비슷하면 싼 쪽을 골라 줍니다. 20초쯤 걸리고 휴대폰에서는 더 걸립니다.</p>
   <div class="fd wide"><span>어디에 맞출지</span><select id="ft-to">${opt("","다음에 깰 만한 곳 (알아서 고르기)",!PL.ft)}${opt("t:auto","카드가 잘 나오는 수련 (위에서 고른 시간)",PL.ft==="t:auto")}${g("아직 못 깬 곳","f",a.filter(x=>!x[1]&&battles(x[0]).length))}${g("깬 곳 다시 탐험","f",a.filter(x=>x[1]&&battles(x[0]).length))}${g("깬 곳 수련 (위에서 고른 시간)","t",a.filter(x=>x[1]&&x[0].w.length))}</select></div>
   <p><label class="fine"><input type="checkbox" id="ft-all"${PL.fal?" checked":""}> 다른 몬스터가 끼고 있는 장비도 쓰기</label></p>
   <p>${PL.plan.map((_,p)=>planUs(p).length?`<button type="button" class="btn" data-act="fit" data-i="${p}">파티 ${p+1} 맞추기</button> `:"").join("")}</p><div id="fto" aria-live="polite">${r&&PL.plan[r.p]&&FIT.key===fitKey(r.p)?fitOut():""}</div>`;
}
function* fitRun(p){
  const S=SAVE.d, F=LW2Fit, st=F.start(S,PL.plan[p].filter(Boolean),PL.fal), kc=knownCaves(), [md,id]=(PL.ft||"").split(":"); let P;
  yield "맞출 지역을 고르는 중입니다"; if(id==="auto"){ const q=[]; for(const c of kc.filter(c=>c[1]).map(c=>CAVE[c[0]]).filter(c=>c.w.length)){ const ok=simTrain(st.us,c,30,H12).ok; if(ok[0]>=.4&&ok[PL.cap-1]<.9) q.push([Object.values(drops(c)).reduce((a,b)=>a+b,0),c.id]); yield "맞출 지역을 고르는 중입니다" } P=q.sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>fitGoal(x[1],"t")); }
  else if(id) P=[fitGoal(id,md)]; else { const pool=k=>kc.filter(c=>!!c[1]===k&&battles(CAVE[c[0]]).length).map(c=>fitGoal(c[0],"f")); P=F.aim(st.us,pool(false)); if(!P.length) P=F.aim(st.us,pool(true)); }
  if(!P.length) return {p,none:1}; const fs=P.map(x=>x.fs), weak=new Set(P.flatMap(x=>x.md==="t"?x.fs.gs:x.fs).flatMap(f=>f.e).flatMap(u=>MON[u.m].wk)), bar=(t,q)=>`${t} ${Math.round(100*(1-Math.pow(.6,q.round+q.at)))}%`, final=function*(us){const o=[];for(const f of fs)if(f.gs){const h=H12.map(()=>0);for(let i=0;i<8;i++){simTrain(us,CAVE[f.id],50,H12).ok.forEach((v,j)=>h[j]+=v/8);yield "결과를 확인하는 중입니다"}o.push(safeH(h,f.h))}else o.push((yield* F.deep(us,[f],1000,"결과를 확인하는 중입니다")).ok[0]);return o};
  const own={...st,bag:F.trim(st.bag,weak)}; let g=F.climb(own,fs,{rounds:8,gain:.015}), q; while(!(q=g.next()).done) yield bar("가진 장비를 바꿔 보는 중입니다",q.value); const a=q.value; if(a.log.length){ g=F.tidy(a.st,fs,st.us); while(!(q=g.next()).done) yield "꼭 필요한 것만 남기는 중입니다"; a.st=q.value.st; if(!F.far(a.st.us,st.us)) a.log.length=0; }
  const lv=k=>S.bld.find(b=>b.id===k)?.l||0, on=(L,t,l)=>L.filter(o=>o.sh.some(s=>s<=l)).map(o=>[t,o.id,undefined,"$"+o.id]), shop=F.trim([...on(D.wep,"w",lv("WeaponShop")),...on(D.arm,"a",lv("ArmorShop"))],weak); let b=null;
  if(shop.length){ /* 가망이 있는데 살 것을 못 찾으면 우연히 놓친 것일 수 있어 한 번 더 찾는다 */ for(let t=0;t<2;t++){ g=F.shopping(a.st,fs,shop,{max:3,gain:.03}); while(!(q=g.next()).done) yield bar(t?"상점의 장비를 한 번 더 견주어 보는 중입니다":"상점의 장비를 견주어 보는 중입니다",q.value); if(q.value.log.length||Math.max(...q.value.r.ok)<.03) break } if(q.value.log.length){ b=q.value; g=F.tidy(b.st,fs,a.st.us); while(!(q=g.next()).done) yield "꼭 필요한 것만 남기는 중입니다"; b.st=q.value.st; if(!F.far(b.st.us,a.st.us)) b=null; } }
  const ch=a.log.length>0, r={p,P:P.map(x=>({id:x.c.id,md:x.md,h:PL.cap})),us:[st.us,a.st.us,b?b.st.us:null],ok:[]}; r.ok[0]=yield* final(st.us); r.ok[1]=ch?yield* final(a.st.us):r.ok[0]; if(b) r.ok[2]=yield* final(b.st.us); return r;
}
function fitCalc(p){
  const box=$("#fto"), no=++FIT.no, key=fitKey(p), g=fitRun(p); const tick=()=>{ if(no!==FIT.no||!document.contains(box)) return; const t=performance.now(); let q; do q=g.next(); while(!q.done&&performance.now()-t<40);
    if(q.done){FIT.key=key;FIT.r=q.value;box.innerHTML=fitOut()} else {box.innerHTML=`<p class="muted">${q.value}</p>`;setTimeout(tick,0)} }; box.innerHTML='<p class="muted">계산하는 중입니다</p>'; setTimeout(tick,20);
}
function fitOut(){
  const r=FIT.r; if(r.none) return '<p class="muted">맞출 곳을 찾지 못했습니다. 이미 모두 90% 넘게 성공하거나 아직 어려운 곳뿐입니다. 위에서 지역을 직접 골라 보세요.</p>';
  const F=LW2Fit, [u0,u1,u2]=r.us, nm=c=>linkOf(c[0],c[1])+(c[2]?` <span class="fine">${enTxt(c[2])}</span>`:""), tr=r.P[0].md==="t", pc=x=>tr?(x?`<b>${x}시간</b>`:'<span class="muted">1시간도 위험</span>'):`<span class="tag ${tone(x)}">${PC(x)}</span>`, less=(a,b)=>{const q=b.map(F.key);return a.filter(c=>{const i=q.indexOf(F.key(c));if(i<0)return true;q.splice(i,1);return false})};
  /* 앞뒤 구성을 견주어 바뀐 몬스터만 적는다 */
  const diff=(A,B)=>B.map((u,i)=>{ const o=A[i], add=less(u.c,o.c), off=less(o.c,u.c), ord=!add.length&&!off.length&&F.order(u.c)!==F.order(o.c); if(!add.length&&!off.length&&!ord&&u.v===o.v) return "";
    const from=c=>{const k=A.findIndex((x,j)=>j!==i&&x.c.some(q=>q[3]===c[3]&&c[0]!=="k"));return k<0?"":` <span class="fine">(${esc(MON[A[k].m].n)}에게서)</span>`}, w=[off.length&&"빼기: "+off.map(nm).join(", "),add.length&&"끼우기: "+add.map(c=>nm(c)+from(c)).join(", "),ord&&"카드 순서 바꾸기",u.v!==o.v&&(u.v?"전열로 옮기기":"후열로 옮기기")].filter(Boolean);
    return `<div class="step"><b>${esc(MON[u.m].n)}</b><br>${w.join("<br>")}<br><span class="fine">바꾼 뒤 순서: ${u.c.map(c=>esc(nameOf(c[0],c[1]))).join(", ")||"없음"}</span></div>` }).join("");
  const d1=diff(u0,u1), low=Math.max(...(r.ok[2]||r.ok[1]))<(tr?1:.03), buy=u2?u2.flatMap(u=>u.c.filter(c=>String(c[3])[0]==="$"&&!u1.some(x=>x.c.some(q=>q[3]===c[3]))).map(c=>[c,u])):[], cost=buy.reduce((a,[c])=>a+(c[0]==="w"?WEP:ARM)[c[1]].pr,0);
  return `<h4>파티 ${r.p+1} 결과</h4>${tbl([tr?"수련":"지역","지금",...(d1?["맞추면"]:[]),...(u2?["사면"]:[])],r.P.map((x,i)=>[`${mC(CAVE[x.id])} <span class="muted">Lv ${CAVE[x.id].lv}</span> ${x.md==="t"?"":lockTxt(CAVE[x.id])}`,pc(r.ok[0][i]),...(d1?[pc(r.ok[1][i])]:[]),...(u2?[pc(r.ok[2][i])]:[])]))}
   ${tr?'<p class="fine">90% 넘게 무사한 시간입니다.</p>':""}${low?'<p class="muted">지금 레벨로는 장비를 바꿔도 이기기 어려운 곳입니다.</p>':""}
   ${d1?`<p><b>가진 장비로 바꿀 것</b></p>${d1}`:"<p>가진 장비로는 지금 조합보다 뚜렷하게 나은 것을 찾지 못했습니다.</p>"}
   ${u2?`<p><b>상점에서 사면 더 좋아지는 것</b> <span class="muted">모두 ${nf(cost)} 골드</span></p><p>${buy.map(([c,u])=>`${nm(c)} <span class="muted">${nf((c[0]==="w"?WEP:ARM)[c[1]].pr)} 골드</span>`).join(", ")}</p>${diff(u1,u2)}`:""}
   <p>${d1||u2?`<button type="button" class="chip" data-act="fitsim">이 조합으로 시뮬</button>`:""}</p><p class="fine">모든 조합을 다 따져 본 것은 아니라서 더 나은 조합이 있을 수도 있습니다. 구성이나 맞출 지역이 바뀌면 답도 달라집니다.</p>`;
}

/* ── 조작 ── */
const setParty=i=>{const a=partyOf(SAVE.d.party[i]);PL.sim=PL.sim||{};for(let k=0;k<4;k++)PL.sim[k]=a[k]||null;PL.sim.op=null};
const planDraw=f=>{const e=$("#plo").closest(".blk");e.outerHTML=planBox();trFill();if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true})};
const redraw=()=>{const f=document.activeElement&&document.activeElement.id,y=scrollY,[t]=location.hash.slice(1).split("/");keep();V[t==="calc"||t==="sim"?t:"sim"]();if(f&&document.getElementById(f))document.getElementById(f).focus({preventScroll:true});scrollTo(0,y)};
document.addEventListener("change",e=>{const t=e.target;
  if(t.dataset.pl){const [p,i]=t.dataset.pl.split(".").map(Number),old=PL.plan[p][i],v=t.value||null;if(v)PL.plan.forEach((a,q)=>a.forEach((x,j)=>{if(x===v)PL.plan[q][j]=old}));PL.plan[p][i]=v;keep();planDraw(t.id);return}
  if(t.id==="pl-mon"){PL.pm=t.value;PLAN.no++;keep();if(PL.pm)planCalc();else $("#plo").innerHTML="";return}
  if(t.id==="pl-cap"){PL.cap=+t.value;keep();if(PLAN.r&&PLAN.key===pickKey())$("#plo").innerHTML=planOut();if((PL.ft||"")[0]==="t"){FIT.no++;$("#fto").innerHTML=""}return}
  if(t.id==="ft-to"||t.id==="ft-all"){if(t.id==="ft-to")PL.ft=t.value;else PL.fal=t.checked;FIT.no++;keep();$("#fto").innerHTML="";return}
  if(t.dataset.u&&t.dataset.k){edit(t.dataset.u,t.dataset.k,t.value);redraw()}});
document.addEventListener("click",e=>{
  const n=e.target.closest("[data-plan]"); if(n){const a=planUs(+n.dataset.plan);PL.sim=PL.sim||{};for(let k=0;k<4;k++)PL.sim[k]=a[k]||null;PL.sim.op=null;PL.sim.md="train";keep();return}
  const l=e.target.closest("[data-first],[data-train]"); if(l){setParty(+(l.dataset.first??l.dataset.train));PL.sim.md=l.dataset.train!==undefined?"train":"first";keep();return}
  const b=e.target.closest("[data-act]"); if(!b) return; const a=b.dataset.act,i=b.dataset.i;
  if(a==="basic"||a==="strip"){const [o,k]=slot(b.dataset.u);o[k].c=a==="basic"?basic(MON[o[k].m]):[];redraw()}
  if(a==="party"){setParty(+i);redraw()} if(a==="md"){PL.sim.md=i;redraw()} if(a==="again") redraw();
  if(a==="fit") fitCalc(+i); if(a==="fitsim"){const r=FIT.r,us=r.us[2]||r.us[1];PL.sim=PL.sim||{};for(let k=0;k<4;k++)PL.sim[k]=us[k]?{...cl(us[k]),c:us[k].c.map(c=>c[2]?c.slice(0,3):c.slice(0,2))}:null;PL.sim.op=null;PL.sim.md=r.P[0].md==="t"?"train":"first";keep();location.hash="#sim/"+r.P[0].id}
  if(a==="plan") planCalc(); if(a==="planreset"){PL.plan=null;keep();planDraw()}
  if(a==="tosim"){setParty(+i);keep();location.hash="#sim"} if(a==="scan") scan(+i);
  if(a==="tocalc"){PL.calc={...(PL.calc||{}),me:saveUnit(SAVE.d.mon.find(x=>x.id===i)),to:0};keep();location.hash="#calc"}
  if(a==="wipe"){const done=()=>{LW2Save.clear();SAVE.d=null;save();scrollTo(0,0)};if(!LW2Cloud.signedIn())done();else if(confirm("이 기기와 구글 계정에 저장된 세이브를 모두 지울까요?"))LW2Cloud.del().then(()=>{CL.t="계정의 세이브를 지웠습니다";CL.bad=0;done()},e=>cTell(cErr(e),1))}
  if(a==="gin"){cTell("구글로 이동합니다");LW2Cloud.signIn()} if(a==="gpull")cPull();
  if(a==="gout"){LW2Cloud.signOut();LW2Save.clear();SAVE.d=null;for(const k in PL)delete PL[k];try{localStorage.removeItem(KEYP)}catch(e){}CL.t="로그아웃했습니다";CL.bad=0;save();scrollTo(0,0)}
});
TABS.splice(1,0,["save","내 세이브"],["calc","계산기"],["sim","시뮬"]); V.save=save; V.calc=calc; V.sim=sim;
const BACK=LW2Cloud.can&&/[?&](code|error)=/.test(location.search); if(BACK) CL.t="로그인을 마무리하는 중입니다";
(BACK?LW2Cloud.complete():Promise.resolve(null)).then(r=>{ if(r){if(r.ok&&r.other){LW2Save.clear();SAVE.d=null} CL.t=r.ok?"":r.error;CL.bad=r.ok?0:1;save()} if(LW2Cloud.can&&LW2Cloud.signedIn()&&(!r||r.ok)) cPull() });
go();
