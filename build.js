/* 빌드 탭: 수련과 모험 두 기준의 추천 구성, 자리마다 좋은 몬스터, 내 세이브로 짠 두 파티 */
const BDS=LW2Build, BDK=["방어","회복","공격"], BDM={t:"수련",a:"모험"}, bdMd=()=>PL.bm==="a"?"a":"t";
const BDG={"방어만":"방패, 갑옷, 투구","회복":"회복 마법, 지팡이, 옷, 장신구","회복 둘":"회복 마법, 지팡이 둘, 장신구","회복+활":"회복 마법, 활, 옷, 장신구","회복 활지팡이":"회복 마법, 활, 지팡이, 장신구","활":"활, 옷, 장신구 또는 투구","창":"창, 옷, 장신구 또는 투구","마법":"공격 마법, 활, 옷, 장신구","전체 마법":"전체 공격 마법, 옷, 장신구","단검":"단검, 갑옷, 투구","검":"검, 갑옷, 투구","도끼":"도끼, 갑옷, 투구","대검":"대검, 갑옷"};
/* 점수를 잴 때 쓴 무기. 구성 이름에도 쓴다 */
const BDW={"회복":"지팡이","회복 둘":"지팡이 둘","회복+활":"활","회복 활지팡이":"활과 지팡이"}, bdName=b=>BDW[b]?`회복, ${BDW[b]}`:b==="방어만"?"방어":b;
/* 방식마다 메인 직업과 어울리는 보조 직업. 보조는 Lv 10 이 되어야 넣을 수 있다. 둘째 지도까지 넣어 계산하면(mp 2) 공격 한 마리의 보조를 고무자로 둔다 */
const BJM={"방어만":"2_Guardian","활":"1_Hunter","창":"1_Spearman","마법":"1_Magician","전체 마법":"2_Sorcerer","단검":"1_Thief","검":"1_Swordsman","도끼":"1_Warrior","대검":"1_Greatswordsman"};
const BJS={"1_Healer":["1_Magician"],"1_Hunter":["2_Inspirer","2_Tracker"],"1_Spearman":["2_Inspirer","2_Tracker"],"1_Thief":["2_Tracker"],"1_Swordsman":["2_Tracker"],"1_Warrior":["2_Tracker"],"1_Greatswordsman":["2_Tracker"],"1_Magician":["2_SpellSniper","2_Sorcerer"],"2_Sorcerer":["1_Magician"],"2_Guardian":["2_Inspirer"]};
const bdMain=(b,has)=>/회복/.test(b)?"1_Healer":b==="방어만"&&!has?"1_Swordsman":BJM[b];
const bdJob=(b,lv,one)=>{const m=bdMain(b,lv>=12), q=lv<12?null:one?"2_Inspirer":(BJS[m]||[]).filter(j=>j!=="2_Inspirer")[0];return `메인 ${lJ(m)}${q?`, 보조 ${lJ(q)}`:""}`};
const bdRole=b=>b==="방어만"?0:/회복/.test(b)?1:2, bdFront=b=>/^(방어만|단검|검|도끼|대검)$/.test(b), bdOwn=m=>mine().filter(x=>x.m===m)[0];
const bdHave=m=>{const x=bdOwn(m);return x?` <span class="tag g">보유 Lv ${x.l}</span>`:""};
/* 카드를 모으기 좋은 곳 */
const bdWhere=(m,s)=>{const ok=a=>CAVE[a[0]].mp<=BDS.mp, a=(trainAt[m]||[]).filter(ok).sort((x,y)=>y[3]-x[3]||CAVE[x[0]].lv-CAVE[y[0]].lv)[0]; return a?`${lC(a[0])} <span class="muted">Lv ${CAVE[a[0]].lv}</span>`:'<span class="muted">모험에서만</span>'};
const bdLine=(l,h,sub,r)=>`<div class="bd">${l}<div>${h}<span class="muted">${sub}</span></div>${r==null?"":`<b class="num">${r}</b>`}</div>`;
const bdTbl=(t,s,l)=>[...t].sort((a,b)=>bdRole(a[1])-bdRole(b[1])).map(([m,b],k,a)=>bdLine(pic(MON[m].i),`<p><b>${BDK[bdRole(b)]}</b> <span class="tag">${bdFront(b)?"전열":"후열"}</span> ${lM(m)} ${l?l(m):bdHave(m)}</p>`,`${BDG[b]}<br>${bdJob(b,BDS.lv,BDS.mp>1&&bdRole(b)===2&&a.findIndex(x=>bdRole(x[1])===2)===k)}`)).join("");
/* 고른 기준의 점수를 크게, 다른 기준의 점수를 그 아래에 */
const bdSc=(k,m,v)=>{const o=bdMd()==="t"?"a":"t", x=BDS[o].s[k].find(q=>q[0]===m);return `<small>${BDM[bdMd()]}</small> ${v}<br><small class="muted">${BDM[o]} ${x?x[1]:"-"}</small>`};
const bdRank=(k,s,a)=>a.map(([x,q])=>bdLine(`<b class="no">${q+1}</b>`+pic(MON[x[0]].i),`<p>${lM(x[0])} ${rk(MON[x[0]].r)}${bdHave(x[0])}</p>`,(k==="방어"?"":(BDW[x[2]]||x[2])+" · ")+bdWhere(x[0],s),bdSc(k,x[0],x[1]))).join("");
/* 가진 몬스터로 자리별 점수의 합이 가장 큰 넷을 고르고, 남은 몬스터로 한 번 더 고른다 */
function bdMine(s){
  const out=[]; let have=new Set(mine().map(x=>x.m));
  for(let p=0;p<2&&have.size>=4;p++){ const [A,B,C]=BDK.map(k=>s.s[k].filter(x=>have.has(x[0])).slice(0,14)); let best=null;
    for(const a of A) for(const b of B) if(b[0]!==a[0]) for(let i=0;i<C.length;i++) for(let j=i+1;j<C.length;j++){ const q=[a,b,C[i],C[j]],id=q.map(x=>x[0]); if(new Set(id).size<4||id.reduce((n,m)=>n+MON[m].pt,0)>14) continue; const v=q.reduce((n,x)=>n+x[1],0); if(!best||v>best[0]) best=[v,q]; }
    if(!best) break; out.push(best[1].map(x=>[x[0],x[2]])); best[1].forEach(x=>have.delete(x[0])); }
  return out;
}
/* 지금 레벨로: 실제 몬스터 레벨과 직업 레벨, 지금 상점에서 살 수 있는 장비로 겨뤄 두 파티를 고른다. md 가 t 면 9시간 수련에서 버틴 비율, a 면 모험에서 나아간 비율로 견준다 */
const BDN={no:0,t:""};
function* bdNow(md){
  const S=SAVE.d, F=LW2Fit, lv=k=>S.bld.find(b=>b.id===k)?.l||1, has=new Set(Object.values(S.card).map(c=>c.t+c.id)), jobs=new Set(S.job), memo={};
  const top=(t,k)=>memo[t+k]??(memo[t+k]=(L=>L?[t,L.id]:0)((t==="w"?D.wep:D.arm).filter(o=>o.k===k&&!o.e&&(has.has(t+o.id)||o.sh.some(s=>s<=lv(t==="w"?"WeaponShop":"ArmorShop")))).sort((a,b)=>b.lv-a.lv)[0])), w=k=>top("w",k), a=k=>top("a",k), w2=(L=>L?["w",L.id]:0)(D.wep.filter(o=>o.k===16&&!o.e&&(has.has("w"+o.id)||o.sh.some(s=>s<=lv("WeaponShop")))).sort((a,b)=>b.lv-a.lv)[1]);
  const U=mine().flatMap(x=>{ const jl=Object.fromEntries(x.jobs), know=F.learned(x).map(c=>SK[c[1]]).filter(s=>s.tr===0).sort((p,q)=>q.lv-p.lv), sk=k=>{const s=know.find(s=>s.k===k);return s&&["k",s.id]};
    return [["방어만",1,bdMain("방어만",jobs.has("2_Guardian")),[a(14),a(11),a(13)]],["회복+활",0,"1_Healer",[sk(32),w(14),a(12),a(10)]],["회복 활지팡이",0,"1_Healer",[sk(32),w(14),w(16),a(10)]],w2?["회복 둘",0,"1_Healer",[sk(32),w(16),w2,a(10)]]:["회복",0,"1_Healer",[sk(32),w(16),a(12),a(10)]],["활",0,"1_Hunter",[w(14),a(12),a(10)]],["창",0,"1_Spearman",[w(15),a(12),a(10)]],["마법",0,"1_Magician",[sk(20),w(14),a(12),a(10)]],["단검",1,"1_Thief",[w(10),a(11),a(13)]],["검",1,"1_Swordsman",[w(11),a(11),a(13)]]]
      .filter(b=>jobs.has(b[2])&&b[3][0]&&b[3].filter(Boolean).length>1).map(([n,v,j,c])=>{const q=(BJS[j]||[]).find(k=>jl[k]>=10);return {n,x,u:{m:x.m,l:x.l,v,job:[j,jl[j]||1],sub:q?[q,jl[q]]:null,c:c.filter(Boolean)}}}).filter(b=>F.legal(b.u,b.u.c)); });
  /* 능력치는 전투 중에 바뀌지 않으므로 개체를 한 번만 만들고 복사해 쓴다. 규칙은 play.js 의 trip, simTrain 과 같다 */
  const TR=md==="t", foe=f=>({b:f.b,E:f.e.map((u,j)=>G.unit(u,1,j+11))}), kn=knownCaves().map(c=>CAVE[c[0]]).filter(c=>TR?c.w.length:battles(c).length>1).map(c=>({c,f:(TR?groupsOf(c):battles(c).map(fightOf)).map(foe)})), tpl=new Map(), of=u=>tpl.get(u)||(tpl.set(u,G.unit(u,0,1)),tpl.get(u)),
    go=(A,f)=>{for(const q of A)q.fx={};const r=G.battle(A,f.E.map(e=>({...e,fx:{}})),{boss:f.b});return r.res===1}, next=(T,A)=>T.map((q,j)=>({...q,id:j+1,hp:Math.max(0,A[j].hp),mp:A[j].mp})),
    one=(T,k)=>{let A=T.map((q,j)=>({...q,id:j+1}));if(TR){for(let t=1;t<=54;t++)if(Math.random()<.5){if(!go(A,k.f[Math.floor(Math.random()*k.f.length)]))return (t-1)/54;A=next(T,A)}return 1}for(let i=0;i<k.f.length;i++){if(!go(A,k.f[i]))return i/k.f.length;A=next(T,A)}return 1},
    run=(t,k,N)=>{const T=t.map(b=>of(b.u));let s=0;for(let i=0;i<N;i++)s+=one(T,k);return s/N}, score=(t,K,N)=>K.reduce((s,k)=>s+run(t,k,N),0)/K.length;
  const fine=t=>new Set(t.map(b=>b.x.id)).size===4&&t.reduce((n,b)=>n+MON[b.u.m].pt,0)<=14&&t.some(b=>b.u.v), id=t=>t.map(b=>b.x.id+b.n).sort().join(), out=[], used=new Set();
  /* 창과 검은 순위표에서 그 몬스터에게 가장 나은 무기이거나 활을 못 들 때만, 지팡이는 순위표에서 나은 쪽만 견준다 */
  const bestOf=(m,k)=>(BDS[md].s[k].find(x=>x[0]===m)||[])[2], bow=new Set(U.filter(b=>b.n==="활").map(b=>b.x.id)), want=b=>b.n==="창"||b.n==="검"?!bow.has(b.x.id)||bestOf(b.x.m,"공격")===b.n:b.n==="회복 활지팡이"?bestOf(b.x.m,"회복")===b.n:true;
  /* 레벨이 높은 16마리만 견준다. 수련은 한 번 도는 데 전투가 많아 횟수도 줄인다 */
  for(let p=0;p<2;p++){ const hi=new Set(S.mon.filter(x=>MON[x.m]&&!used.has(x.id)).sort((a,b)=>b.l-a.l).slice(0,16).map(x=>x.id)), A=U.filter(b=>hi.has(b.x.id)&&want(b)), pick=n=>A.filter(b=>b.n===n).sort((q,r)=>r.u.l-q.u.l), name=p?"다음으로 좋은 파티":"가장 좋은 파티"; if(new Set(A.map(b=>b.x.id)).size<4) break;
    let t=null; for(const d of pick("방어만")){ const g=[d]; for(const b of [...A.filter(b=>/^회복/.test(b.n)).sort((q,r)=>r.u.l-q.u.l).slice(0,1),...pick("활")]) if(g.length<4&&!g.some(q=>q.x.id===b.x.id)) g.push(b); if(fine(g)&&(!t||G.stats(d.u).def>G.stats(t[0].u).def)) t=g; } if(!t) break;
    /* 두 번째 바퀴의 지역은 첫 바퀴에서 좋았던 여러 구성의 평균으로 고른다. 한 구성으로만 고르면 그 구성에 맞는 지역만 남는다.
       지역은 거의 못 가는 곳과 늘 이기는 곳을 빼고 남은 곳을 모두 쓴다. 후보가 많은 첫 고르기에서만 셋 가운데 하나씩 쓴다 */
    let good=[t]; for(let turn=0;turn<2;turn++){ const K=[]; for(const k of kn){ K.push([good.reduce((s,q)=>s+run(q,k,turn?6:8),0)/good.length,k]); yield `${name}: 겨룰 지역을 고르는 중입니다`; } const near=[...K].sort((x,y)=>Math.abs(x[0]-.6)-Math.abs(y[0]-.6)), mid=K.filter(x=>x[0]>.12&&x[0]<.97).sort((x,y)=>x[0]-y[0]), cs=(mid.length<12?near.slice(0,12):mid).map(x=>x[1]), few=o=>cs.length<24?cs:cs.filter((_,i)=>i%3===o%3), M=28/cs.length, seen=new Map([[id(t),t]]); let s=score(t,cs,Math.ceil(8*M));
      for(let step=0;step<(turn?6:3);step++){ let C=[]; for(let i=0;i<4;i++) for(const b of A){ const q=t.map((x,j)=>j===i?b:x); if(b!==t[i]&&fine(q)) C.push(q); }
        for(const [N,k] of [[0,40],[2,12],[8,1]]){ const r=[]; for(const q of C){ r.push([N?score(q,cs,Math.ceil(N*M)):score(q,few(step),1),q]); if(k===1) seen.set(id(q),q); yield `${name}: 바꿔 보는 중입니다 (${turn*3+step+1}번째)`; } C=r.sort((x,y)=>y[0]-x[0]).slice(0,k); if(k>1) C=C.map(x=>x[1]); }
        if(!C.length||C[0][0]<=s+.012) break; [s,t]=C[0]; }
      /* 비슷한 후보끼리 많이 겨뤄 고른다. 거의 같으면 회복 담당이 하나이고 활을 쓰는 쪽 */
      const r=[]; for(const q of seen.values()) r.push([score(q,cs,Math.ceil(4*M)),q]); r.sort((x,y)=>y[0]-x[0]).splice(turn?7:3); for(const x of r){ x[0]=0; for(let i=0;i<(turn?6:2);i++){ x[0]+=score(x[1],cs,Math.ceil(5*M))/(turn?6:2); yield `${name}: 마지막 후보를 겨루는 중입니다`; } x[0]+=(x[1].filter(b=>/회복/.test(b.n)).length===1?.015:0)+x[1].filter(b=>b.n==="창").length*-.01; } t=r.sort((x,y)=>y[0]-x[0])[0][1]; good=[t,...[...seen.values()].filter(q=>q!==t).slice(-5)]; }
    t.forEach(b=>used.add(b.x.id)); out.push(t.map(b=>[b.x.id,b.n,b.u.job,b.u.sub,b.u.c])); }
  return out;
}
const BNV=4, bnOk=()=>PL.bn&&PL.bn.at===SAVE.d.at&&PL.bn.v===BNV&&PL.bn.r[bdMd()];
const bdNowBox=()=>{ const r=bnOk(), x=i=>SAVE.d.mon.find(q=>q.id===i); if(!r) return `<p class="muted" id="bdn">${BDN.t||"계산하는 중입니다"}</p>`;
  return (r.length?r.map((t,p)=>`<h4>${p?"다음으로 좋은 파티":"가장 좋은 파티"}</h4>`+[...t].sort((a,b)=>bdRole(a[1])-bdRole(b[1])).map(([i,b,j,q])=>bdLine(pic(MON[x(i).m].i),`<p><b>${BDK[bdRole(b)]}</b> <span class="tag">${bdFront(b)?"전열":"후열"}</span> ${lM(x(i).m)} <span class="muted">Lv ${x(i).l}</span></p>`,`${BDG[b]}<br>메인 ${lJ(j[0])} Lv ${j[1]}${q?`, 보조 ${lJ(q[0])} Lv ${q[1]}`:""}${x(i).mj&&x(i).mj!==j[0]&&JOB[x(i).mj]?` <span class="tag y">지금은 ${esc(JOB[x(i).mj].n)}</span>`:""}`)).join("")).join("")+`<p><button type="button" class="chip" data-bdgo="1">이 구성을 파티 짜기에 넣기</button> <button type="button" class="chip" data-bdgo="2">다시 계산</button></p>`:`<p class="muted">앞에 세울 몬스터와 장비가 모자라 짜지 못했습니다.</p>`)+
   '<p class="fine">지금 몬스터 레벨과 직업 레벨, 지금 상점에서 파는 장비로 발견한 지역을 돌아 보고, 위에서 고른 기준(수련이나 모험)으로 골랐습니다. 메인 직업은 가진 것 가운데 알맞은 것으로 바꾸고, 보조는 이미 Lv 10 이 된 직업만 넣는다고 보았습니다. 연성소에 맡긴 몬스터는 가리지 않습니다. 비슷한 후보가 여럿이면 다시 계산할 때 한두 마리가 바뀔 수 있습니다.</p>'; };
function bdNowRun(){
  if(bnOk()) return; const no=++BDN.no, at=SAVE.d.at, md=bdMd(), g=bdNow(md); BDN.t=""; const tick=()=>{ const e=document.getElementById("bdn"); if(no!==BDN.no||!e||!SAVE.d||SAVE.d.at!==at) return; const t=performance.now(); let q; do q=g.next(); while(!q.done&&performance.now()-t<40);
    if(q.done){const o=PL.bn&&PL.bn.at===at&&PL.bn.v===BNV?PL.bn.r:{};PL.bn={at,v:BNV,r:{...o,[md]:q.value}};keep();BDN.t="";e.closest("[data-now]").innerHTML=bdNowBox()} else {BDN.t=q.value;e.textContent=q.value;setTimeout(tick,0)} }; setTimeout(tick,20);
}
const BDJT=[["방어","2_Guardian","","DEF 가 오르고, HP 가 절반 아래인 동료가 맞을 물리 공격을 대신 받습니다. 검사보다 수련은 4점, 모험은 2점쯤 높습니다. 검사는 검 피해만 늘려서 방패만 드는 몬스터에게는 효과가 없으니, 수호자를 얻으면 바로 바꾸세요. 어울리는 보조는 없습니다."],
  ["회복","1_Healer","1_Magician","힐러는 HEAL 을 올리고 Lv 15 까지 더 센 회복 마법을 배웁니다. 마법사 Lv 10 은 MP 를 6 늘려 회복을 더 오래 쓰게 합니다. 보조로 수련은 0~2점, 모험은 0~1점 오릅니다."],
  ["활","1_Hunter","2_Tracker","궁수는 활 피해를 올리고 후열의 적부터 노립니다. 추적자는 한 번 노린 적을 이어서 때리게 합니다. 보조로 넣어도 1점 안에서 비슷합니다."],
  ["활 (한 마리만)","1_Hunter","2_Inspirer","동료가 쓰러지면 살아남은 모두의 무기 피해가 고무자 레벨만큼(Lv 10 이면 10) 오릅니다. 파티에 한 마리면 충분하고, 구성 전체가 1점쯤 오릅니다."],
  ["창·단검","1_Spearman,1_Thief","2_Tracker","창병은 적의 HP 가 많을수록 세지고, 도적은 HP 가 가장 낮은 적을 노립니다. 보조로 넣어도 1점 안에서 비슷합니다."],
  ["단일 공격 마법","1_Magician","2_SpellSniper","마법사는 MP 를 올리고 공격 마법을 배웁니다. 저격술사는 후열의 적부터 노리게 합니다. 보조로 넣어도 1점 안에서 비슷합니다."],
  ["전체 공격 마법","2_Sorcerer","1_Magician","마도사의 전체 마법은 MP 를 많이 씁니다. 보조 마법사로 MP 를 늘리면 5점쯤 오릅니다."]];
function buildView(){
  const md=bdMd(), s=BDS[md], my=SAVE.d?bdMine(s):[], pick=`<p class="chips" role="group" aria-label="점수 기준">${Object.keys(BDM).map(k=>`<button type="button" class="chip" data-bd="${k}" aria-pressed="${k===md}">${BDM[k]} 기준</button>`).join("")}</p>`;
  $("#out").innerHTML=`<p class="lede" style="margin-top:16px">몬스터를 모두 Lv ${BDS.lv} 로 맞추고 같은 수준의 상점 장비를 끼워 여러 지역에서 겨뤄 찾은 구성입니다. 이 도감의 시뮬로 계산한 결과이니 참고로 봐 주세요.</p>
  ${blk("기본 틀: 방어 하나, 회복 하나, 공격 둘",[["방어","전열","방패, 갑옷, 투구. 무기는 빼는 편이 낫습니다"],["회복","후열","회복 마법, 지팡이나 활, 옷, 장신구"],["공격 둘","후열",BDG["활"]]].map(x=>bdLine("",`<p><b>${x[0]}</b> <span class="tag">${x[1]}</span></p>`,x[2])).join("")+
   `<ul><li>적은 전열부터 때립니다. 앞에 단단한 한 마리만 세우면 뒤의 셋은 거의 맞지 않습니다.</li><li>회복 담당의 무기는 몬스터마다 다릅니다. HEAL 이 높은 몬스터는 지팡이가 1~2점 높았고, 회복에 약한 몬스터는 활로 함께 때리는 편이 나았습니다. 지팡이는 SPD 가 3 깎입니다. 아래 회복 목록에는 둘 가운데 나은 쪽을 적었습니다.</li><li>후열 공격에는 갑옷을 입히지 마세요. SPD 가 6 깎여서, 공격 둘 다 갑옷을 입히면 옷과 장신구를 끼울 때보다 수련은 평균 6점, 모험은 2점 낮았습니다. 장신구 대신 투구를 써도 1점쯤 차이입니다.</li><li>스켈레톤처럼 ATK 가 높고 HP 가 낮은 몬스터는 뒤에서 활을 쏘는 편이 강합니다.</li><li>몬스터 레벨은 카드로 오르므로 파티에 없어도 키울 수 있습니다. 모험과 수련에 데려가야 오르는 것은 직업 레벨입니다.</li></ul>`)}
  ${pick}<p class="fine">${md==="t"?"수련 기준은 9시간 수련에서 얼마나 오래 버티는지입니다. 전투 사이에 HP 와 MP 가 차지 않아서 MP 가 많은 회복 담당이 앞섭니다.":"모험 기준은 지역에 한 번 도전해서 얼마나 멀리 나아가는지입니다. 금방 끝나서 한 번에 많이 회복하는 쪽이 앞섭니다."}</p>
  ${blk(`${BDM[md]} 추천 구성`,bdTbl(s.top[0],s)+`<p class="fine">${BDS.mp===1?"귀환의 땅에서 얻는 몬스터만으로":"모든 몬스터로"} 찾았고, Lv ${s.al[1]}~${s.al[2]} 지역 ${s.al[0]}곳에서 겨뤘습니다. 출격 코스트는 ${s.top[0].reduce((n,x)=>n+MON[x[0]].pt,0)} / 14 입니다.</p>`+
   fold("거의 같은 점수의 다른 구성",`<ul>${s.top.slice(1).map(t=>`<li>${[...t].sort((a,b)=>bdRole(a[1])-bdRole(b[1])).map(([m,b])=>`${lM(m)} <span class="muted">(${bdName(b)})</span>`).join(", ")}</li>`).join("")}</ul>`))}
  ${blk("자리마다 좋은 직업",BDJT.map(([n,m,q,t])=>bdLine("",`<p><b>${n}</b> 메인 ${m.split(",").map(lJ).join("·")}${q?`, 보조 ${lJ(q)}`:""}</p>`,t+([...m.split(","),q].some(j=>JOB[j]?.soon)?" 아직 공개 전인 직업이라 지금은 쓸 수 없고, 이 탭의 추천에도 넣지 않았습니다.":""))).join("")+`<ul><li>보조 직업은 그 몬스터가 <b>Lv 10 이상</b>으로 키운 직업만 넣을 수 있습니다.</li><li>메인과 보조의 효과는 똑같이 함께 적용되고, 경험치는 메인만 받습니다. 그래서 <b>Lv 10 을 넘긴 직업을 보조로 옮기고 새 직업을 메인에 두면</b> 손해 없이 두 번째 직업을 키울 수 있습니다.</li><li>몇 점 오르는지는 좋은 구성 하나에서 그 직업만 바꿔 견준 차이입니다. 보조 직업은 대부분 0~2점이라 몬스터 레벨과 장비가 먼저입니다.</li><li>이 탭의 점수는 보조 직업 Lv 10 을 넣어 계산했습니다.</li></ul>`)}
  ${SAVE.d&&my.length?blk("내 몬스터로 짜면: 지금 레벨",`<div data-now="1">${bdNowBox()}</div>`):""}
  ${blk(my.length?`내 몬스터로 짜면: 모두 Lv ${BDS.lv} 까지 키웠을 때`:"내 몬스터로 짜면",my.length?my.map((t,p)=>`<h4>${p?"다음으로 좋은 파티":"가장 좋은 파티"}</h4>`+bdTbl(t,s,m=>`<span class="muted">Lv ${bdOwn(m).l}</span>`)).join("")+`<p class="fine">모두 같은 레벨까지 키웠을 때의 순서라서, 누구를 키울지 정할 때 보시면 됩니다. 지금 갈 수 있는 곳은 ${`<a class="j" href="#save">내 세이브</a>`}의 「파티 짜기와 추천」에서 볼 수 있습니다.</p>`
   :`<p class="muted">${SAVE.d?"몬스터가 네 마리 이상 있어야 짤 수 있습니다.":`<a class="j" href="#save">내 세이브</a>를 올리면 가진 몬스터로 두 파티를 짜 줍니다.`}</p>`)}
  ${pick}${BDK.map(k=>{const a=s.s[k].map((x,q)=>[x,q]), more=SAVE.d?a.filter(([x,q])=>q>=6&&bdOwn(x[0])):[];
    return blk(`${k} 자리에 좋은 몬스터 <small class="fine">${BDM[md]} 점수순</small>`,bdRank(k,s,a.slice(0,6))+(more.length?fold(`그 밖의 내 몬스터 ${more.length}마리`,bdRank(k,s,more)):"")+fold(`7위부터 모두 보기 (${a.length-6}마리)`,bdRank(k,s,a.slice(6))))}).join("")}
  <p class="fine">지역 이름은 카드를 모으기 좋은 곳이고, 옆에 적은 무기는 점수를 잴 때 쓴 것입니다. 좋은 구성에서 그 자리만 바꿔 넣고 어려운 지역을 돌려 쟀습니다. 수련 점수는 9시간 가운데 평균 몇 %를 버텼는지(Lv ${BDS.t.cv[0]}~${BDS.t.cv[1]} 지역 ${BDS.t.c}곳), 모험 점수는 평균 몇 %까지 나아갔는지(Lv ${BDS.a.cv[0]}~${BDS.a.cv[1]} 지역 ${BDS.a.c}곳)입니다. 같은 자리, 같은 기준끼리만 비교해 주세요. 2~3점 차이는 다시 계산하면 뒤바뀔 수 있습니다. 상점 장비는 Lv ${BDS.gl} 까지 썼고, 속성 장비와 강화는 넣지 않았습니다.</p>`;
  if(SAVE.d&&my.length) bdNowRun();
}
document.addEventListener("click",e=>{const g=e.target.closest("[data-bdgo]"); if(g){ if(g.dataset.bdgo==="1"){planInit();bnOk().forEach((t,p)=>{if(PL.plan[p])PL.plan[p]=t.map(x=>x[0])});keep();location.hash="#save"} else {if(PL.bn&&PL.bn.r)PL.bn.r[bdMd()]=null;keep();g.closest("[data-now]").innerHTML=bdNowBox();bdNowRun()} return}
  const b=e.target.closest("[data-bd]");if(!b)return;const y=scrollY;const k=$$("[data-bd]").indexOf(b);PL.bm=b.dataset.bd;keep();buildView();scrollTo(0,y);const n=$$("[data-bd]")[k];if(n)n.focus({preventScroll:true})});
TABS.push(["build","빌드"]); V.build=buildView;
