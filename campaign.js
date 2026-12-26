'use strict';
const el=document.getElementById('game'), sheet=document.getElementById('sheet'), music=document.getElementById('music');
const {heroes:H,kinds:K,laws:L,gears:E,bonds:B}=War;
const rulers=['江左起兵','北境风云','长驱中州','兵临王城'], orders=['轻松','标准','挑战'];
const places=['鹤鸣渡','古松林','乌石寨','白狼坡','风雪驿','雁回关','芦花荡','赤峡口','望月台','龙门原','长乐街','承天门'];
const bosses=['石魁','赫连骁','白翎','景昭'];
const svgPaths={
 arrow:'M3 12H21M14 5L21 12L14 19',back:'M20 12H4M11 5L4 12L11 19',
 help:'M5 4H16Q19 4 19 7V20H6Q3 20 3 17V6Q3 4 5 4ZM4 17Q4 15 7 15H19M8 8H15M8 11H13M7 4V15',
 share:'M5 10H3V21H21V10H19M12 15V2M7 7L12 2L17 7',
 close:'M5 5L19 19M19 5L5 19',sound:'M10 4L5 9H2V15H5L10 20ZM14 8Q18 12 14 16M17 4Q24 12 17 20',
 mute:'M10 4L5 9H2V15H5L10 20ZM15 9L21 15M21 9L15 15',
 sword:'M3 3L7 4L18 15L15 18L4 7ZM12 20L20 12M17 17L22 22M3 22L8 17M4 12L12 20M14 8L18 4L22 3L21 7L17 11',
 check:'M4 12L9 17L20 6',flag:'M5 22V3M5 4C12 -1 14 8 21 4L18 9L21 14C15 18 12 8 5 13',
 reset:'M4 4V10H10M5 9A8 8 0 1 1 5 16',log:'M4 6H20M4 12H20M4 18H15',
 next:'M6 5L13 12L6 19M13 5L20 12L13 19',bag:'M4 8H20V21H4ZM8 10V6A4 4 0 0 1 16 6V10M4 15H20M12 13V17'
};
const icon=n=>`<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${svgPaths[n]}"/></svg>`;
const button=(a,t,c='btn',attr='')=>`<button class="${c}" data-do="${a}" ${attr}>${t}</button>`;
const tool=(a,i,title)=>button(a,icon(i),'tool',`aria-label="${title}" title="${title}"`);
const face=(n,c='',size=0)=>`<i class="portrait ${c}" role="img" aria-label="${H[n].name}" style="--x:${n%4*100/3}%;--y:${Math.floor(n/4)*50}%;${size?'--size:'+size+'px':''}"></i>`;
const tag=(s,d=false)=>`<i class="tag ${d?'danger':''}">${s}</i>`;
const coin=n=>`<span class="amount">${n}</span>`;
const key='qyzl:run-v1';
function get(k,def=null){try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
const urlArgs=new URLSearchParams(location.search);
const today=()=>Number(new Date(Date.now()+28800000).toISOString().slice(0,10).replace(/-/g,''));
let daily=false;
const invited=+urlArgs.get('seed')>>>0;
const invitLevel=[0,1,2].includes(+urlArgs.get('d'))&&urlArgs.has('d')?+urlArgs.get('d'):1;
let G=get(key),screen='title',pending=0,difficulty=1,sound=get('qyzl:sound',false),savedOk=true,notimer=0;
if(!G||!G.team||!G.phase)G=null;
const save=()=>{if(G)savedOk=put(key,G)};
function notice(s){let n=document.querySelector('#notice');(sheet.open?sheet:document.body).append(n);n.textContent=s;n.className='on';clearTimeout(notimer);notimer=setTimeout(()=>n.className='',1950)}
function modal(title,html){
 const n=document.querySelector('#notice');if(n){document.body.append(n);n.className=''}
 sheet.innerHTML=`<section class="panel surface modal"><div class="pair"><h2>${title}</h2>${tool('close','close','关闭')}</div>${html}</section>`;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;
}
function closeModal(){sheet.close();const n=document.querySelector('#notice');if(n)document.body.append(n)}
function confirmDo(title,s,a,t='确定'){modal(title,`<p>${s}</p><div class="line"></div><div class="row">${button('close','取消','btn grow')}${button(a,t,'btn main grow')}</div>`)}
const soundBtn=()=>tool('music',sound?'sound':'mute',sound?'关闭音乐与音效':'开启音乐与音效');
const tools=(share=true)=>`<div class="tools">${share?tool('share','share','分享挑战'):''}${soundBtn()}${tool('help','help','玩法说明')}</div>`;
const bar=(extra='',share=true)=>`<header class="bar"><div class="row">${button('home',icon('back')+' 首页','navbtn')}<span class="brand">群英逐鹿</span></div><div class="row">${extra}${tools(share)}</div></header>`;
function title(){
 pauseBattle();screen='title';closeModal();
 const live=G&&G.phase!=='end';const endless=G?.phase==='end'&&G?.win;
 el.innerHTML=`<section class="home"><div class="intro"><div class="eyebrow">水墨战棋</div><h1>群英逐鹿<span class="seal">山河</span></h1><div class="buttons">
 ${invited?button('invite','应战','brush')+`<span class="saved">同局挑战 · ${orders[invitLevel]} · ${invited}</span>`:''}
 ${live?button('resume','继续征途',invited?'under':'brush')+`<span class="saved">${icon('flag')}${G.cycle?'无尽 '+G.cycle+' · ':G.daily?'每日 · ':''}${rulers[chap()]} · 第 ${G.stage} 战 · ${orders[G.difficulty]}</span>`:''}
 ${endless?button('endless','无尽征战',invited?'under':'brush')+button('new','新征途','under'):''}
 ${!live&&!invited&&!endless?button('new','开始征途','brush'):''}
 <div class="homeLinks">${live||invited?button('new','新征途','')+'<i>◆</i>':''}${button('daily','每日一战','')}<i>◆</i>${button('codex','群英谱','')}<i>◆</i>${button('history','战绩','')}</div>
 </div></div>${tools(false)}<small class="footer">壹 · 山河卷</small></section>`;
}
function chap(){return Math.floor((G.stage-1)/3)}
function lineup(){
 return War.create({team:G.team,cycle:G.cycle||0,mission:missionFor(G.road),stage:G.stage,elite:G.road===1,seed:roll(41+G.road),difficulty:G.difficulty,laws:G.laws});
}
function missionFor(i){if(i!==2)return '';return ({4:'hunt',5:'hold',7:'escape',8:'hunt',10:'hold',11:'escape'})[G.stage]||''}
function roll(s,seed=G.seed,stage=G.stage){
 let n=(seed+Math.imul(G?.cycle||0,72362)+Math.imul(s,7919)+Math.imul(stage,249017))>>>0;
 n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0||1;
}
function sample(arr,count,s,seed=G.seed,stage=G.stage){
 const pool=[...arr],out=[];while(pool.length&&out.length<count){out.push(pool.splice(roll(s++,seed,stage)%pool.length,1)[0])}return out;
}
const ids=a=>a.map((_,i)=>i);
const unitFor=h=>({hero:h,kind:H[h].kind,gear:-1});
function heroCard(h,a,foot){
 const k=K[H[h].kind];
 return button(a,`${face(h,'fullart')}<div class="cardbody"><div class="pair"><b>${H[h].name}</b>${tag(k.name)}</div><p>${H[h].desc}</p><div class="foot">${foot}  ›</div></div>`,'card surface')
}
function pickStart(){
 screen='pick';
 el.innerHTML=bar('',false)+`<section class="page"><div class="eyebrow">第一卷 · 江左起兵</div><h2 class="heading">沙场点将</h2><p class="subtitle">择一位主将，与副将一同出征</p>
 <div class="selectRow">${orders.map((d,i)=>button('difficulty '+i,d,'btn '+(difficulty===i?'teal':''),daily&&i!==1?'disabled':'')).join('')}</div>
 <small>${['敌军较弱，战败可重整 3 次','战败可重整 1 次，适合首场征途','敌军更强，战败即告终局'][difficulty]}</small>
 <div class="cards">${[0,1,2].map((h,i)=>heroCard(h,'start '+i,'与'+H[[1,4,5][i]].name+'出征')).join('')}</div>
 <small>${daily?'每日挑战 · 北京时间零点更新':pending===invited?'好友同局':'战局'} · ${pending}　 四章十二战 · 通关开启无尽</small></section>`;
}
function start(h){
 G={cycle:0,daily,phase:'camp',seed:pending,difficulty,stage:1,team:[unitFor(h),unitFor([1,4,5][h])],laws:[],gold:30,tries:[3,1,0][difficulty],road:0,rolls:0,inventory:[],bought:[],b:null,kills:0,turns:0,elites:0,history:[],log:[]};go('camp')
}
function bonds(b){return b.bonds.map(i=>button('bond '+i,'◆ '+B[i].name,'tag')).join('')||button('bonds','查看羁绊 ›','tag')}
function itemSlot(t,i){
 return button('unit '+i,`${face(t.hero)}<span><b>${H[t.hero].name}</b><small>${K[t.kind].name} · ${E[t.gear]?.name||'换装'}</small></span>`,'slot')
}
function roster(){
 return `<div class="pair"><h2>军阵 <small>${G.team.length} / 6</small></h2><div class="row">${G.visited===G.stage?tag('已访'):button('event','行军奇遇','mini teal')}${button('shop',icon('bag')+' 军市','mini')}</div></div>
 <div class="roster">${G.team.map(itemSlot).join('')}${G.team.length%2?'<div class="slot empty">待招募</div>':''}</div>
 <div class="pair"><div class="links">${bonds(lineup())}</div><small>点武将换兵、换装</small></div>
 <div class="line"></div><div class="pair"><h3>兵法 <small>${G.laws.length} / 5</small></h3>${button('archive','兵书 ›','navbtn')}</div>
 <div class="links">${G.laws.map(id=>button('book '+id,L[id].name,'tag')).join('')||'<p>战后可选兵法，效果全军共享。</p>'}</div>`
}
const rewardName={gear:'装备',law:'兵法',hero:'将领'};
function routeReward(i){
 if(G.stage%3===0)return ['law'];
 if(G.stage===1)return ['gear'];
 if(G.stage===2)return i===1?['gear','law']:['law'];
 const plain=roll(711)%2?'gear':'law';return i===1?['gear','law']:[i?plain==='gear'?'law':'gear':plain];
}
const recruits=[1,4,8,10];
const payout=()=>G.road===1?55:G.stage%3===0?60:30;
function routeButton(i){
 const boss=G.stage%3===0,risky=i===1||boss;
 const quest={hunt:'斩将夺旗',hold:'坚守五轮',escape:'双队突围'}[missionFor(i)];
 const desc=quest||(boss?'击破 '+bosses[chap()]:i===1?'敌方增兵 · 双份战利品':i===2?'绕行山道':'正面迎敌');
 const rewards=routeReward(i).map(x=>rewardName[x]);if(G.team.length<6&&recruits.includes(G.stage))rewards.push('招募');
 return button('road '+i,`<i class="badge">${boss?'帅':i===1?'险':i===2?'谋':'战'}</i><span class="grow"><b>${desc}</b><small>${rewards.join(' · ')}　+${i===1?55:boss?60:30} 银</small></span>${G.road===i?icon('check'):''}`,'road '+(G.road===i?'active ':'')+(risky?'danger':''))
}
function camp(){
 const b=lineup(),enemy=b.units.filter(u=>u.side);
 el.innerHTML=bar(coin(G.gold))+`<section class="page camp">${G.cycle?'<div class="red" style="margin-bottom:14px"><b>无尽征战 · 第 '+G.cycle+' 轮</b></div>':''}<div class="chapters">${rulers.map((name,i)=>`<div class="chapter ${i===chap()?'now':i<chap()?'past':''}"><i>${'壹贰叁肆'[i]}</i>${name}</div>`).join('')}</div>
 <div class="campGrid"><div class="surface panel">${roster()}</div>
 <div class="surface panel"><div class="pair"><h2>${places[G.stage-1]}</h2>${tag('第 '+G.stage+' / 12 战',!!b.bossDesc)}</div>
 ${b.bossDesc?`<div class="bossStrip"><div class="bossArt" style="--pos:${chap()*100/3}%"></div><div><small>镇关首领</small><h2>${bosses[chap()]}</h2></div></div>`:''}${routeButton(0)}${G.stage%3&&G.stage>1?routeButton(G.stage===2?1:2):''}${G.stage>3&&G.stage%3?routeButton(1):''}
 <div class="boxnote"><b>敌情 · </b>${enemy.map(u=>u.boss?u.name:K[u.kind].name).join('、')}${b.bossDesc?'<br>'+b.bossDesc:''}${b.mission?'<br><b>'+b.objective+'</b>':''}${b.weather?'<br><b>'+b.weather.name+'</b> · '+b.weather.desc:''}</div>
 <div class="pair" style="margin-top:15px"><small>${orders[G.difficulty]} · 重整 ${G.tries} 次</small>${button('deploy','布阵出战 '+icon('arrow'),'btn main')}</div></div></div></section>`;
}
function slotInfo(i){
 const t=G.team[i],h=H[t.hero],k=K[t.kind],b=lineup(),u=b.units[i];
 modal('将领调遣',`<div class="row">${face(t.hero,'',72)}<div><h2>${h.name}</h2><p>${h.desc}</p></div></div>
 <h3>兵种</h3><div class="links">${K.map((k,j)=>button('kind '+i+' '+j,k.name,'mini '+(t.kind===j?'teal':''))).join('')}</div>
 <div class="boxnote" style="margin-top:10px"><b>兵力 ${u.max}　攻 ${u.atk}　射程 ${u.range}　移动 ${u.move}</b><p>${k.desc}</p><p>${k.skill} · ${k.skillDesc}</p></div>
 <h3>装备</h3><div class="list">${t.gear>=0?offer(E[t.gear],'unequip '+i,'卸下',true):'<p>暂无装备</p>'}${G.inventory.map((v,j)=>offer(E[v],'equip '+i+' '+j,'装备')).join('')}</div>
 ${button('close','调遣完毕','btn full main','style="margin-top:16px"')}`)
}
function offer(v,a,tip,active=false,off=false){return button(a,`<span class="grow"><b>${v.name}</b><small>${v.desc}</small></span>${tag(tip)}`,'offer '+(active?'selected':''),off?'disabled':'')}
function shop(){
 const idsForSale=sample(ids(E),3,311);
 modal(`军市 · ${G.gold} 银`,`<p>装备每件 60 银，可在军阵里换装。每战更新。</p><div class="line"></div><div class="list">${idsForSale.map(j=>offer(E[j],'buy '+j,G.bought.includes(j)?'售罄':'60 银',false,G.bought.includes(j)||G.gold<60)).join('')}</div>
 <div class="line"></div><p>空闲装备　${G.inventory.map(v=>E[v].name).join('、')||'无'}</p>${button('close','返回军阵','btn full','style="margin-top:14px"')}`)
}
function inventory(i,j){
 const t=G.team[i],old=t.gear;t.gear=j===-1?-1:G.inventory.splice(j,1)[0];if(old>=0)G.inventory.push(old);save();camp();slotInfo(i)
}
function historyPage(){
 let data=get('qyzl:history',[]);
 modal('征战记录',button('awards','功勋 · '+get('qyzl:awards',[]).length+' / '+awards.length,'btn full teal','style="margin-bottom:14px"')+(data.length?`<div class="list">${data.map(r=>`<div class="offer">${face(r.hero)}<div class="grow"><b>${H[r.hero].name} · ${r.cycle?"无尽 "+r.cycle:r.daily?"每日":orders[r.difficulty]}</b><small>${r.turns} 回合 · 击破 ${r.kills} 队</small></div>${tag(r.win?'天下一统':'止步第 '+r.stage+' 战',!r.win)}</div>`).join('')}</div><p>仅保留本浏览器最近十次完整征途。</p>`:'<p>完成一次征途，主将、战绩与回合数就会记在这里。</p>'))
}
function compendium(t='heroes'){
 let list=War[t];modal('群英谱',`<div class="links">${Object.entries({heroes:'将领',kinds:'兵种',laws:'兵法',gears:'装备',bonds:'羁绊',weathers:'天候'}).map(([k,n])=>button('codex '+k,n,'mini '+(t===k?'teal':''))).join('')}</div>
 <div class="line"></div><div class="list">${list.map((v,i)=>`<div class="row">${t==='heroes'?face(i):t==='kinds'?'<div style="width:55px;flex-shrink:0">'+Ink.man(i,0,false)+'</div>':''}<div><b>${v.name}</b>${v.kind!=null?'　'+tag(K[v.kind].name):''}<p>${v.desc}</p>${t==='kinds'?'<p>'+v.skill+' · '+v.skillDesc+'</p>':''}</div></div>`).join('')}</div>`)
}
function guide(){
 modal('行军手册',`<div class="list"><p><b class="jade">一　布阵</b>　青色为我军，朱红为敌军。开战前点选我军，再点后两排格子，可移位或互换。</p>
 <p><b class="jade">二　行动</b>　每队每轮可先移动，再普攻、施展绝技或防守。点青色格预走位，点目标预览效果，再确认出手。行动前可随时改走位。</p>
 <p><b class="jade">三　攻守</b>　按上下左右格数计算距离。防守减伤 45%。枪克骑，弓克枪，弩克盾，骑克弓弩，克制时伤害 +3。</p>
 <p><b class="jade">四　胜负</b>　一般战斗要求在 24 回合内歼灭敌军。岔路可选择斩将、坚守或突围，以战场目标为准。每章末战击破金冠首领即可过关。战后全军恢复，阵亡将领归队。</p>
 <p><b class="jade">五　征途</b>　每战选路和战利品。装备每将一件，兵法最多五种。军市用银两购装备。自动模式只接管本场战斗，可随时切回手动。</p></div>
 <h3>地形</h3><div class="links">${War.tiles.map((t,i)=>`<span class="row" style="width:48%"><span style="width:36px">${Ink.land(i,3)}</span><span><b>${t.name}</b><br><small>${t.desc}</small></span></span>`).join('')}</div>
 <div class="line"></div><p>进度保存在当前浏览器中。分享挑战只分享初始战局与难度，不包含存档。</p>`)
}
function settle(){
 const b=G.b;if(!b?.result||G.phase!=='fight')return;
 pauseBattle();
 G.lastKills=b.units.filter(u=>u.side&&u.hp<=0).length;
 G.kills+=G.lastKills;G.turns+=b.turn;
 if(b.result==='lose'){if(G.tries>0)return go('failed');return finish(false)}
 G.elites+=+(G.road===1);playFx('win');awardBattle();
 G.history.push(G.road);G.gold+=payout();
 if(G.stage===12)return finish(true);
 G.prizes=routeReward(G.road);
 if(G.team.length<6&&recruits.includes(G.stage))G.prizes.push('hero');
 G.rolls=0;go('reward');
}
function finish(win){
 G.win=win;
 let old=get('qyzl:history',[]);
 put('qyzl:history',[{hero:G.team[0].hero,cycle:G.cycle||0,daily:!!G.daily,seed:G.seed,kills:G.kills,turns:G.turns,stage:G.stage,difficulty:G.difficulty,win},...old].slice(0,10));
 go('end')
}
function reward(){
 const type=G.prizes[0],hero=type==='hero',law=type==='law',source=hero?H:law?L:E;
 const pool=ids(source).filter(i=>hero?!G.team.some(t=>t.hero===i):!law||!G.laws.includes(i));
 let opts=sample(pool,3,(hero?160:law?220:300)+G.rolls*7);
 const lootCard=i=>button('claim '+i,`<div class="cardbody"><i class="token">${source[i].name[0]}</i><b>${source[i].name}</b><p>${source[i].desc}</p><div class="foot">${law?'研习兵法':'分配装备'} ›</div></div>`,'card surface');
 el.innerHTML=bar(coin(G.gold))+`<section class="page">
 <div class="eyebrow">${places[G.stage-1]} · 大捷</div>
 <h2 class="heading">${hero?'招募将领':law?'兵法':'军备'}</h2>
 <p class="subtitle">${G.b.turn} 回合　击破 ${G.lastKills} 队　获得 ${payout()} 银</p>
 <div class="cards ${hero?'':'loot'}">${opts.map(i=>hero?heroCard(i,'claim '+i,'加入军阵'):lootCard(i)).join('')}</div>
 <div class="center row wrap">${button('refresh',icon('reset')+' 换一批 · 20 银','btn',G.gold<20?'disabled':'')}${button('team','查看阵容','btn')}${G.stage===10&&hero?button('skipHero','不招募，取 80 银','btn'):''}</div>
 <p style="margin-top:14px">${G.prizes.length>1?'下一项 · '+rewardName[G.prizes[1]]:'选择后返回军营，准备下一战'}</p>
 </section>`;
}
function claim(id){
 const type=G.prizes[0];
 if(type==='hero'){G.team.push(unitFor(id));return advance()}
 if(type==='law'){
  if(G.laws.length<5){G.laws.push(id);return advance()}
  return modal('替换兵法',`<p>新兵法 <b>${L[id].name}</b> · ${L[id].desc}</p><div class="line"></div><div class="list">${G.laws.map((l,i)=>offer(L[l],'swapLaw '+id+' '+i,'替换')).join('')}${button('sellLaw','保留原有兵法，换取 40 银','btn')}</div>`)
 }
 modal('分配装备',`<p><b>${E[id].name}</b> · ${E[id].desc}。换下的装备将收回行囊。</p><div class="line"></div><div class="list">${G.team.map((t,i)=>button('getGear '+id+' '+i,face(t.hero)+`<span class="grow"><b>${H[t.hero].name}</b><br><small>${K[t.kind].name} · ${E[t.gear]?.name||'暂无装备'}</small></span>`+tag('装备'),'offer')).join('')}${button('getGear '+id+' -1','收入行囊','btn')}</div>`)
}
function advance(){
 closeModal();G.prizes.shift();G.rolls=0;
 if(G.prizes.length)return go('reward');
 G.stage++;G.b=null;G.bought=[];G.road=0;G.log=[];
 go('camp')
}
function summary(){
 const retry=G.phase==='failed',win=G.win;
 el.innerHTML=bar()+`<section class="page"><div class="over surface panel">
 <div class="eyebrow">${G.cycle?'无尽 '+G.cycle:G.daily?'每日挑战':orders[G.difficulty]} · 第 ${G.stage} 战</div>
 <h2 class="heading ${win?'red':''}">${win?'天下一统':'沙场折戟'}</h2>
 <p>${win?'四方烽烟终息，山河归于一统。':G.b.mission==='escape'?'能突围的队伍不足，试试先护住两支骑兵。':G.log.at(-1)?.includes('粮草')?'粮草耗尽，须在 24 回合内取胜。':places[G.stage-1]+'一役，我军全军覆没。'}</p>
 <div class="center wrap row" style="margin:20px 0">${G.team.map(t=>face(t.hero,'',54)).join('')}</div>
 <div class="line"></div><div class="row">${[['回合',G.turns],['击破敌军',G.kills],['精锐战胜',G.elites]].map(([t,n])=>`<div class="stat"><b>${n}</b><small>${t}</small></div>`).join('')}</div><div class="line"></div>
 <div class="stack">${win?button('endless','无尽征战 · 第 '+((G.cycle||0)+1)+' 轮','btn teal')+'<small>保留阵容、装备和兵法，最多带 200 银。敌军更强，开局没有重整次数。</small>':''}
 ${retry?button('retry','重整军阵 · 剩余 '+G.tries+' 次','btn main')+button('giveup','结束本局'):button('new','再启征途','btn main')+button('replay','挑战相同战局')}
 <div class="center row">${button('team','阵容回顾','mini')}${button('share',icon('share')+' 邀友挑战','mini')}</div></div></div></section>`
}
function teamView(){
 modal('我方军阵',`<div class="list">${G.team.map(t=>`<div class="row">${face(t.hero)}<div><b>${H[t.hero].name}　${K[t.kind].name}</b><p>${H[t.hero].desc}${t.gear>=0?' · '+E[t.gear].name:''}</p></div></div>`).join('')}</div><h3>军中羁绊</h3>${lineup().bonds.map(i=>'<p>'+B[i].name+' · '+B[i].desc+'</p>').join('')||'<p>尚未激活</p>'}<h3>兵法</h3>${G.laws.map(i=>'<p>'+L[i].name+' · '+L[i].desc+'</p>').join('')||'<p>暂无</p>'}`)
}
async function share(){
 const url=new URL('https://xytxxt99.github.io/qunying-zhulu/');
 if(G){url.searchParams.set('seed',G.seed);url.searchParams.set('d',G.difficulty)}
 const data={url:url.toString(),title:'群英逐鹿',text:'《群英逐鹿》同局挑战 · 看看谁能更快平定四方。'};
 try{if(navigator.share){await navigator.share(data);return}await navigator.clipboard.writeText(data.url);notice('同局挑战链接已复制')}
 catch(e){if(e.name!=='AbortError')modal('分享同局挑战',`<p>长按复制下面的链接</p><p style="word-break:break-all;user-select:all">${data.url}</p>`)}
}
function go(s){G.phase=s;save();show()}
function show(){
 screen=G.phase;window.scrollTo(0,0);
 ({camp,deploy:drawBattle,fight:drawBattle,reward,failed:summary,end:summary})[screen]();
 if(!savedOk)notice('浏览器未允许保存，关闭页面后进度可能丢失')
}
music.volume=.34;
const sounds={};
function playFx(name){
 if(!sound)return;
 try{const tone=sounds[name]??(sounds[name]=new Audio('assets/'+name+'.mp3'));tone.volume=name==='tap'?.31:.48;tone.currentTime=0;tone.play().catch(()=>{})}catch{}
}

function playMusic(){if(sound&&music.paused&&!document.hidden)music.play().catch(()=>{})}
function handle(a,p,q){
 const i=+p,j=+q;
 switch(a){
 case 'close':closeModal();return;
 case 'music':sound=!sound;put('qyzl:sound',sound);if(!sound){music.pause();Object.values(sounds).forEach(t=>t.pause())}else playMusic();el.querySelectorAll('button[data-do=music]').forEach(n=>n.outerHTML=soundBtn());return;
 case 'daily':daily=true;pending=today();difficulty=1;return pickStart();
 case 'endless':
  if(!G?.win||G.phase!=='end')return;
  G.cycle=(G.cycle||0)+1;G.stage=1;G.b=null;G.road=0;G.visited=0;G.bought=[];G.log=[];G.win=false;G.tries=0;G.history=[];G.gold=Math.min(200,G.gold);return go('camp');
 case 'event':return encounter(p);
 case 'new':case 'invite':case 'replay':
  daily=a==='replay'?!!G.daily:a==='invite'&&invited===today()&&invitLevel===1;
  pending=a==='invite'?invited:a==='replay'?G.seed:Math.floor(Math.random()*89999999)+10000000;
  difficulty=a==='invite'?invitLevel:a==='replay'?G.difficulty:1;return pickStart();
 case 'resume':resetBattleUI();return show();
 case 'home':return title();
 case 'start':if(G&&G.phase!=='end')return confirmDo('开启新征途','新征途会替换当前进度，战绩和功勋会保留。','confirmStart '+i,'开启新局');return start(i);
 case 'confirmStart':closeModal();return start(i);
 case 'difficulty':difficulty=i;return pickStart();
 case 'history':return historyPage();
 case 'awards':return awardPage();
 case 'share':return share();
 case 'help':return guide();
 case 'codex':return compendium(p);
 case 'archive':return compendium('laws');
 case 'bonds':return compendium('bonds');
 case 'team':return teamView();
 case 'bond':return modal(B[i].name,'<p>'+B[i].desc+'</p>'+button('bonds','查看全部羁绊','under'));
 case 'book':return modal(L[i].name,'<p>'+L[i].desc+'</p>');
 case 'road':G.road=i;save();return camp();
 case 'unit':return slotInfo(i);
 case 'kind':G.team[i].kind=j;save();camp();return slotInfo(i);
 case 'shop':return shop();
 case 'buy':if(G.gold<60||G.bought.includes(i))return;G.gold-=60;G.bought.push(i);G.inventory.push(i);save();camp();shop();notice('已收入行囊，点武将即可换装');return;
 case 'equip':return inventory(i,j);
 case 'unequip':return inventory(i,-1);
 case 'deploy':G.b=lineup();resetBattleUI();return go('deploy');
 case 'retry':if(G.tries<1)return;G.tries--;G.b=null;G.log=[];return go('camp');
 case 'giveup':return confirmDo('结束征途','本局还可重整军阵，结束后将无法继续。','abandon','结束本局');
 case 'abandon':closeModal();return finish(false);
 case 'refresh':if(G.gold>=20){G.rolls++;G.gold-=20;save();reward()}return;
 case 'claim':return claim(i);
 case 'getGear':if(j<0)G.inventory.push(i);else{let t=G.team[j];if(t.gear>=0)G.inventory.push(t.gear);t.gear=i}return advance();
 case 'skipHero':G.gold+=80;return advance();
 case 'swapLaw':G.laws[j]=i;return advance();
 case 'sellLaw':G.gold+=40;return advance();
 default:return battleControl(a,p);
 }
}
document.addEventListener('click',e=>{
 let btn=e.target.closest('button[data-do]');if(!btn||btn.disabled)return;
 if(btn.dataset.do!=='music'){playMusic();playFx('tap')}
 handle(...btn.dataset.do.split(' '))
});
sheet.addEventListener('close',()=>{if(screen==='fight')armAI()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else{playMusic();if(screen==='fight')armAI()}});


const awards=[
 ['初露锋芒','第一次战胜敌军',()=>true],
 ['阵脚不乱','三支以上部队全员生还',b=>G.team.length>=3&&b.units.every(u=>u.side||u.hp||u.escaped)],
 ['一骑绝尘','击破一位首领只用一回合',b=>b.bossDesc&&b.turn===1],
 ['横扫千军','一场击破 7 队敌军',()=>G.lastKills>=7],
 ['三军齐备','同时激活三种羁绊',b=>b.bonds.length===3],
 ['以少胜多','攻克三个精锐关卡',()=>G.elites>=3],
 ['暗度陈仓','仍有敌军时完成突围',b=>b.mission==='escape'&&b.units.some(u=>u.side&&u.hp)],
 ['固若金汤','守住一场坚守战',b=>b.mission==='hold'],
 ['擒贼擒王','完成一次斩将战',b=>b.mission==='hunt'],
 ['天下一统','攻破承天门',()=>G.stage===12],
 ['运筹帷幄','全程未托管，通关十二战',()=>G.stage===12&&!G.usedAuto],
 ['一日千里','完成每日挑战',()=>G.stage===12&&G.daily],
 ['逆势而上','挑战难度统一天下',()=>G.stage===12&&G.difficulty===2],
 ['山河再起','在无尽征战中胜利一次',()=>G.cycle>0]
];
function awardBattle(){
 let list=get('qyzl:awards',[]),add=[];
 awards.forEach(([name,,test],i)=>{if(!list.includes(i)&&test(G.b)){list.push(i);add.push(name)}});
 if(add.length){put('qyzl:awards',list);notice('功勋 · '+add.join('、'))}
}
function awardPage(){
 const list=get('qyzl:awards',[]);
 modal('功勋 · '+list.length+' / '+awards.length,'<div class="crestRow">'+awards.map(([n,d],i)=>`<div class="crest ${list.includes(i)?'':'locked'}"><b>${list.includes(i)?'✦ ':''}${n}</b><small>${d}</small></div>`).join('')+'</div>')
}

