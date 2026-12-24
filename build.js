/* 빌드 탭: 단계별 추천 구성, 자리마다 대신 쓸 몬스터, 내 세이브로 짠 두 파티 */
const BDS=LW2Build, BDK=["방어","회복","공격"];
const BDG={"방어만":"방패, 갑옷, 투구","회복":"회복 마법, 지팡이, 옷, 장신구","회복+활":"회복 마법, 활, 옷, 장신구","활":"활, 갑옷, 옷","창":"창, 갑옷, 옷","마법":"공격 마법, 활, 옷, 장신구","전체 마법":"전체 공격 마법, 옷, 장신구","단검":"단검, 갑옷, 투구","검":"검, 갑옷, 투구","도끼":"도끼, 갑옷, 투구","대검":"대검, 갑옷"};
const BDJ=(b,late)=>b==="방어만"?(late?"수호자":"검사"):/회복/.test(b)?"힐러":({"활":"궁수","창":"창병","마법":"마법사","전체 마법":"마도사","단검":"도적","검":"검사","도끼":"전사","대검":"대검사"})[b];
const bdRole=b=>b==="방어만"?0:/회복/.test(b)?1:2, bdFront=b=>/^(방어만|단검|검|도끼|대검)$/.test(b), bdOwn=m=>mine().filter(x=>x.m===m)[0];
const bdHave=m=>{const x=bdOwn(m);return x?` <span class="tag g">보유 Lv ${x.l}</span>`:""};
/* 그 단계에서 카드를 모으기 좋은 곳 */
const bdWhere=(m,s)=>{const ok=a=>CAVE[a[0]].lv<=s.to&&CAVE[a[0]].mp<=s.mp, a=(trainAt[m]||[]).filter(ok).sort((x,y)=>y[3]-x[3]||CAVE[x[0]].lv-CAVE[y[0]].lv)[0]; return a?`${lC(a[0])} <span class="muted">Lv ${CAVE[a[0]].lv}</span>`:'<span class="muted">모험에서만</span>'};
const bdLine=(l,h,sub,r)=>`<div class="bd">${l}<div>${h}<span class="muted">${sub}</span></div>${r==null?"":`<b class="num">${r}</b>`}</div>`;
const bdTbl=(t,s,l)=>[...t].sort((a,b)=>bdRole(a[1])-bdRole(b[1])).map(([m,b])=>bdLine(pic(MON[m].i),`<p><b>${BDK[bdRole(b)]}</b> <span class="tag">${bdFront(b)?"전열":"후열"}</span> ${lM(m)} ${l?l(m):bdHave(m)}</p>`,`${BDG[b]} · ${BDJ(b,s.lv>=20)}`)).join("");
const bdRank=(k,s,a)=>a.map(([x,q])=>bdLine(`<b class="no">${q+1}</b>`+pic(MON[x[0]].i),`<p>${lM(x[0])} ${rk(MON[x[0]].r)}${bdHave(x[0])}</p>`,(x[2]===(k==="방어"?"방어만":k==="회복"?"회복":"활")?"":x[2]+" · ")+bdWhere(x[0],s),x[1])).join("");
/* 가진 몬스터로 자리별 점수의 합이 가장 큰 넷을 고르고, 남은 몬스터로 한 번 더 고른다 */
function bdMine(s){
  const out=[]; let have=new Set(mine().map(x=>x.m));
  for(let p=0;p<2&&have.size>=4;p++){ const [A,B,C]=BDK.map(k=>s.s[k].filter(x=>have.has(x[0])).slice(0,14)); let best=null;
    for(const a of A) for(const b of B) if(b[0]!==a[0]) for(let i=0;i<C.length;i++) for(let j=i+1;j<C.length;j++){ const q=[a,b,C[i],C[j]],id=q.map(x=>x[0]); if(new Set(id).size<4||id.reduce((n,m)=>n+MON[m].pt,0)>14) continue; const v=q.reduce((n,x)=>n+x[1],0); if(!best||v>best[0]) best=[v,q]; }
    if(!best) break; out.push(best[1].map(x=>[x[0],x[2]])); best[1].forEach(x=>have.delete(x[0])); }
  return out;
}
function buildView(){
  const i=PL.bd??0, s=BDS[i], my=SAVE.d?bdMine(s):[], late=s.lv>=20;
  $("#out").innerHTML=`<p class="lede" style="margin-top:16px">몬스터를 같은 레벨, 같은 수준의 상점 장비로 맞춰 놓고 여러 지역에서 겨뤄 찾은 구성입니다. 이 도감의 시뮬로 계산한 결과이니 참고로 봐 주세요.</p>
  ${blk("기본 틀: 방어 하나, 회복 하나, 공격 둘",[["방어","전열","방패, 갑옷, 투구. 무기는 빼는 편이 낫습니다 · 검사, 나중에 수호자"],["회복","후열",BDG["회복"]+" · 힐러"],["공격 둘","후열",BDG["활"]+" · 궁수"]].map(x=>bdLine("",`<p><b>${x[0]}</b> <span class="tag">${x[1]}</span></p>`,x[2])).join("")+
   `<ul><li>적은 전열부터 때립니다. 앞에 단단한 한 마리만 세우면 뒤의 셋은 거의 맞지 않습니다.</li><li>스켈레톤처럼 ATK 가 높고 HP 가 낮은 몬스터는 뒤에서 활을 쏘는 편이 강합니다.</li><li>몬스터 레벨은 카드로 오르므로 파티에 없어도 키울 수 있습니다. 모험과 수련에 데려가야 오르는 것은 직업 레벨입니다.</li></ul>`)}
  <p>${BDS.map((x,k)=>`<button type="button" class="chip" data-bd="${k}" aria-pressed="${k===i}">${x.n} · Lv ${x.lv} 안팎</button>`).join(" ")}</p>
  ${blk(`${s.n} 추천 구성`,bdTbl(s.top[0],s)+`<p class="fine">${s.mp===1?`귀환의 땅 Lv ${s.to} 지역까지에서 만나는 몬스터만으로`:"모든 몬스터로"} 찾았고, Lv ${s.cv[0]}~${s.cv[1]} 지역에서 겨뤘습니다. 출격 코스트는 ${s.top[0].reduce((n,x)=>n+MON[x[0]].pt,0)} / 14 입니다.</p>`+
   fold("거의 같은 점수의 다른 구성",`<ul>${s.top.slice(1).map(t=>`<li>${[...t].sort((a,b)=>bdRole(a[1])-bdRole(b[1])).map(([m,b])=>`${lM(m)} <span class="muted">${b}</span>`).join(", ")}</li>`).join("")}</ul>`))}
  ${blk("내 몬스터로 짜면",my.length?my.map((t,p)=>`<h4>${p?"다음으로 좋은 파티":"가장 좋은 파티"}</h4>`+bdTbl(t,s,m=>`<span class="muted">Lv ${bdOwn(m).l}</span>`)).join("")+`<p class="fine">모두 Lv ${s.lv} 까지 키웠을 때의 순서입니다. 지금 레벨로 갈 수 있는 곳은 ${`<a class="j" href="#save">내 세이브</a>`}의 「파티 짜기와 추천」에서 볼 수 있습니다.</p>`
   :`<p class="muted">${SAVE.d?"몬스터가 네 마리 이상 있어야 짤 수 있습니다.":`<a class="j" href="#save">내 세이브</a>를 올리면 가진 몬스터로 두 파티를 짜 줍니다.`}</p>`)}
  ${BDK.map(k=>{const a=s.s[k].filter(x=>x[3]).map((x,q)=>[x,q]), more=SAVE.d?a.filter(([x,q])=>q>=6&&bdOwn(x[0])):[];
    return blk(`${k} 자리에 좋은 몬스터`,bdRank(k,s,a.slice(0,6))+(more.length?fold(`그 밖의 내 몬스터 ${more.length}마리`,bdRank(k,s,more)):""))}).join("")}
  <p class="fine">지역 이름은 카드를 모으기 좋은 곳입니다. 점수는 그 자리에만 바꿔 넣고 지역 ${s.c}곳을 돌았을 때 평균 몇 %까지 나아갔는지입니다. 같은 자리끼리만 비교해 주세요. 1~2점 차이는 다시 계산하면 뒤바뀔 수 있습니다. 속성 장비와 적의 속성은 따로 맞추지 않았습니다.${late?" 후반은 상점 장비 Lv "+s.gl+"까지를 썼습니다.":""}</p>`;
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-bd]");if(!b)return;const y=scrollY;PL.bd=+b.dataset.bd;keep();buildView();scrollTo(0,y);const n=document.querySelector(`[data-bd="${PL.bd}"]`);if(n)n.focus({preventScroll:true})});
TABS.push(["build","빌드"]); V.build=buildView;
