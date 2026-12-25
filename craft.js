/* 장비 강화 탭: 붙을 능력과 확률, +1 수치 (게임 코드 Crafting.Candidates, Crafting.Roll, Enhancement.CraftValue) */
/* 뽑는 비중 [능력, 비중]. "e무기"·"e방어" 는 속성 10종이 0.5씩 */
const CFW={
 10:[[100,95],[101,60],[102,50],[103,10],[181,2],[153,1],[180,.5],[182,.5],[154,.1],[152,.01]],
 11:[[100,95],[102,30],[101,20],[103,10],[181,1],[180,1],[153,1],[182,.5],[154,.1],[152,.01]],
 12:[[100,95],[101,50],[103,20],[102,5],[181,1],[153,1],[180,.5],[182,.5],[154,.1],[152,.01]],
 13:[[100,95],[103,20],[101,10],[102,5],[181,1],[153,1],[180,.5],[182,.5],[154,.1],[152,.01]],
 14:[[100,95],[102,50],[101,20],[103,1],[153,1],[180,.5],[182,.5],[155,.1],[154,.1],[181,.01],[152,.01]],
 15:[[100,95],[101,30],[102,30],[103,5],[180,2],[153,1],[181,.1],[155,.1],[154,.1],[152,.01]],
 16:[[306,50],[307,50],[302,50],[300,20],[153,1],[154,1],[182,.5],[155,.1],[152,.01]]};
const CFA={
 10:[[302,95],[205,20],[380,10],[203,5],[206,5],[232,3],[231,.1]],
 11:[[301,80],[200,35],[204,20],[203,15],[205,5],[206,1],[232,1],[231,.05]],
 12:[[301,95],[203,25],[206,15],[232,1],[231,.05]],
 13:[[200,75],[203,20],[301,20],[380,10],[232,5],[231,.5]],
 14:[[303,95],[234,15],[380,10],[203,5],[232,1],[231,.5]]};
const CFN={100:"공격력 강화",101:"방어 무시",102:"첫 타격 강화",103:"빈사 피해 강화",152:"공격 횟수 증가",153:"HP 흡수",154:"MP 흡수",155:"마법 MP 절감",180:"관통 공격",181:"확산 공격",182:"적 전체 사정권",200:"방어력 강화",203:"마법 방어",204:"물리 반사",205:"전투 시작 때 프로텍트",206:"빈사 HP 회복",230:"자동 HP 회복",231:"자동 MP 회복",232:"전투 시작 MP 회복",233:"전투 시작 HP 회복",234:"가드 회복",250:"속도 증가",300:"마력·회복력 강화",301:"최대 HP 강화",302:"최대 MP 강화",303:"방패 방어력 강화",304:"속성 추가 피해",305:"속성 내성",306:"마력 증가",307:"회복력 증가",380:"수면 무효"};
/* 장비 하나의 후보 [능력, 비중, 속성] */
function cfList(o,isW){
  const els=Object.keys(D.el).filter(e=>isW||!(o.sg||[]).includes(+e)), L=(isW?CFW:CFA)[o.k].map(([k,w])=>[k,w]);
  if(!isW) L.push([250,o.spd<0?10:5],[230,3],[233,.5]);
  return [...L,...els.map(e=>[isW?304:305,.5,+e])];
}
/* 능력마다 [능력, 크래프트 확률, 찬란석 셋 가운데 나올 확률] */
function cfOdds(o,isW){
  const L=cfList(o,isW), W=L.reduce((a,x)=>a+x[1],0), ks=[...new Set(L.map(x=>x[0]))];
  const miss=(rest,w,n)=>n?rest.reduce((a,x,i)=>a+x[1]/w*miss(rest.filter((_,j)=>j!==i),w-x[1],n-1),0):1;
  /* 찾는 능력이 셋에 하나도 없을 확률: 나머지에서만 세 번 뽑는다. 뽑은 것은 빠지므로 전체 비중도 함께 준다 */
  return ks.map(k=>[k,L.filter(x=>x[0]===k).reduce((a,x)=>a+x[1],0)/W,1-miss(L.filter(x=>x[0]!==k),W,3)]).sort((a,b)=>b[1]-a[1]);
}
/* +1 을 했을 때의 수치 */
function cfVal(o,isW,k){
  const l=o.lv, g=e=>G.gearOf(isW?"w":"a",o.id,{[e]:1}), up=(a,b)=>`${a} → ${b}`;
  switch(k){
    case 100:{const q=g(100);return "피해 "+up(o.mn+" ~ "+o.mxd,q.mn+" ~ "+q.mxd)} case 101:return "상대 DEF 의 10% 무시"; case 102:return "전투마다 이 무기의 첫 물리 공격 피해 +30%"; case 103:return "내 HP 가 30% 아래일 때 물리 피해 +30%";
    case 152:return "한 번 더 공격"; case 153:return "준 피해의 10% 회복"; case 154:return "MP "+(2+Math.floor((l-1)/5))+" 흡수"; case 155:return "MP 소모 -15%"; case 180:return "뒤의 적까지 공격"; case 181:return "닿는 범위의 다른 적도 공격 (적이 많을수록 약해짐)"; case 182:return "적의 전열과 후열을 모두 대상으로 삼음";
    case 200:return "DEF "+up(o.df,g(200).df); case 203:return "RES +"+(Math.floor(l/2)+2); case 204:return "실제로 잃은 HP 의 40% 를 돌려줌"; case 205:return "첫 턴 동안 물리 피해 -"+(Math.floor(l/2)+3); case 206:return "HP 가 30% 아래로 내려가면 한 번 "+(8+2*l)+" 회복";
    case 230:return "턴마다 HP +"+(2+Math.floor((l-1)/5)); case 231:return "턴마다 MP +"+(1+Math.floor((l-1)/10)); case 232:return "전투 시작 때 MP +"+(3+Math.floor((l-1)/3)); case 233:return "전투 시작 때 HP +"+(6+2*Math.floor((l-1)/3)); case 234:return "이 방패로 막은 턴 끝에 HP +"+(Math.floor(l/2)+2);
    case 250:return "SPD +4"; case 300:{const q=g(300);return `MAG ${up(o.mag,q.mag)}, HEAL ${up(o.heal,q.heal)}`} case 301:return "최대 HP +"+(l+4); case 302:return "최대 MP +"+(6+Math.floor((l-1)/3)); case 303:return "방패 방어 "+up(o.sd,g(303).sd);
    case 304:return "속성 하나, 위력 "+l+(o.e?" (원래 속성과 같으면 더해짐)":"")+". DEF 를 무시"; case 305:return "속성 하나의 피해를 절반으로"; case 306:return "MAG "+up(o.mag,g(306).mag); case 307:return "HEAL "+up(o.heal,g(307).heal); case 380:return "수면에 걸리지 않음";
  } return "";
}
/* 글이 많은 표: 줄바꿈과 왼쪽 정렬 */
const cfTbl=(h,r)=>`<div class="cft">${tbl(h,r)}</div>`;
const cfPc=x=>x>=.995?"거의 100%":x>=.1?Math.round(x*100)+"%":x>=.001?(x*100).toFixed(1)+"%":"0.1% 미만";
function craftView(id){
  const o=WEP[id]||ARM[id]||WEP[PL.cf]||ARM[PL.cf]||D.wep.find(w=>w.n==="나무 활"), isW=!!WEP[o.id]; PL.cf=o.id; keep(); const kinds=[...Object.entries(D.wk).map(([k,n])=>["w",+k,n]),...Object.entries(D.ak).map(([k,n])=>["a",+k,n])], same=(isW?D.wep:D.arm).filter(x=>x.k===o.k).sort((a,b)=>a.lv-b.lv), top=Math.min(3,BLD.Craft.cv.length);
  $("#out").innerHTML=`<p class="lede" style="margin-top:16px">대장간에서 장비에 능력을 붙이는 방법입니다. 확률과 수치는 게임 코드에서 읽은 값이고, 강화한 장비의 전투 기록으로는 아직 맞춰 보지 못했습니다.</p>
  ${blk("두 가지 방법",cfTbl(["","크래프트","찬란석 크래프트"],[["재료","같은 장비 하나 (사라짐)","찬란석 1개"],["붙는 능력","무작위 1개","셋을 보고 하나를 고름"],["쓸 수 있는 장비","강화 단계가 같은 장비끼리","강화하지 않은 장비만"]])+
   `<ul><li>${lB("Craft")}이 있어야 합니다. ${BLD.Craft.cv.map(lC).join(", ")} 지역을 깨면 지을 수 있고, 마을에 배치하지 않아도 됩니다.</li>
   <li>대장간 레벨이 1 이면 +1, 2 이면 +2, 3 이면 +3 까지 됩니다. ${top<3?`지금 버전에서는 대장간을 주는 지역이 ${BLD.Craft.cv.length}곳이라 <b>+${top} 까지</b>입니다.`:""}</li>
   <li>붙은 능력은 바꾸거나 뗄 수 없습니다. +1 끼리 합치면 새로 뽑지 않고 상대의 능력을 그대로 물려받습니다.</li>
   <li>누가 끼고 있거나 모험 중인 장비는 재료로 쓸 수 없습니다.</li>
   <li>찬란석은 기도로 삽니다. 1개 500, 3개 1,350, 5개 2,000 입니다. 셋 가운데 고르기 전에 앱을 끄면 찬란석만 사라집니다.</li></ul>`)}
  ${blk("붙는 능력과 확률",`<div class="chips" role="group" aria-label="장비 종류" style="margin-bottom:10px">${kinds.map(([t,k,n])=>`<button type="button" class="chip" data-cfk="${t}${k}" aria-pressed="${(t==="w")===isW&&k===o.k}">${n}</button>`).join("")}</div>
   <p><label for="cf-o">장비</label> <select id="cf-o">${same.map(x=>opt(x.id,`${x.n} (Lv ${x.lv})`,x.id===o.id)).join("")}</select> ${isW?lW(o.id):lA(o.id)}</p>
   ${cfTbl(["능력과 +1 수치","크래프트","찬란석 셋 중"],cfOdds(o,isW).map(([k,a,b])=>[`<b>${CFN[k]}</b><br><span class="fine">${cfVal(o,isW,k)}</span>`,cfPc(a),cfPc(b)]))}
   <p class="fine">크래프트는 그 능력이 붙을 확률, 찬란석은 보여 주는 셋 안에 들어 있을 확률입니다. 확률은 장비 종류가 정하고 레벨과는 상관없습니다.</p>`)}
  ${blk("무엇을 고를까",cfTbl(["장비","먼저","그다음"],[["전열의 투구·갑옷","방어력 강화","최대 HP 강화"],["전열의 방패","방패 방어력 강화","마법 방어"],["회복 담당의 부적·지팡이","최대 MP 강화","회복력 증가"],["활","속성 추가 피해 (어느 속성이든)","첫 타격 강화, 공격력 강화"]])+
   `<ul><li>최대 MP 는 회복 마법을 한 번 더 쓸 수 있게 될 때 크게 듭니다. 힐은 한 번에 MP ${D.sk.find(s=>s.n==="힐").mp} 입니다.</li><li>방어력은 1 만 올라도 약한 공격을 여러 번 맞는 전열에게 큰 차이를 냅니다.</li>
   <li>같은 장비가 둘 생기면 합치기 전에, 장비가 모자란 다른 몬스터에게 주는 편이 나을 때가 많습니다.</li><li>찬란석은 비싸니 상점에서 팔지 않거나 값이 비싼 장비에 쓰는 편이 낫습니다.</li></ul>
   <p class="fine">Lv 7 ~ 9 파티로 첫 도전과 수련을 여러 번 돌려 견준 결과입니다. 파티와 지역에 따라 달라질 수 있습니다.</p>`)}`;
  $("#cf-o").onchange=e=>{location.hash="#craft/"+e.target.value};
}
document.addEventListener("click",e=>{const b=e.target.closest("[data-cfk]");if(!b)return;const t=b.dataset.cfk[0]==="w"?D.wep:D.arm,k=+b.dataset.cfk.slice(1),o=[...t].filter(x=>x.k===k).sort((x,y)=>x.lv-y.lv)[0],q=b.dataset.cfk,y=scrollY;history.replaceState(null,"","#craft/"+o.id);craftView(o.id);scrollTo(0,y);document.querySelector(`[data-cfk="${q}"]`)?.focus({preventScroll:true})});
TABS.push(["craft","강화"]); V.craft=craftView;
