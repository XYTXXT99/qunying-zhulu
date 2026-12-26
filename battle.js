'use strict';
// 每次只结算一队。走位和选取目标都是临时状态，确认才写入存档。
let selected=-1, pos=-1, mode='hit', target=-1, auto=false, clock=0, speed=get('qyzl:speed',1), threat=-1, frozen=false;
const living=(side)=>G.b.units.filter(u=>u.hp>0&&(side==null||side===u.side));
const soldier=(id)=>G.b.units.find(w=>w.id===id&&w.hp>0);
function pauseBattle(){clearTimeout(clock);auto=false;frozen=false}
function resetBattleUI(){pauseBattle();selected=-1;pos=-1;mode='hit';target=-1;threat=-1}
function selectUnit(u){selected=u?.id??-1;pos=u?.pos??-1;target=-1;mode='hit';threat=-1}
function armAI(){
 clearTimeout(clock);
 if(screen!=='fight'||frozen||sheet.open||document.hidden)return;
 if(G.b.result){clock=setTimeout(settle,Math.round(500/speed));return}
 if(!G.b.side&&!auto)return;
 clock=setTimeout(()=>{
  if(screen!=='fight'||frozen||sheet.open||document.hidden||!G.b.side&&!auto)return;
  const a=War.ai(G.b);if(a)execute(a)
 },Math.round(730/speed))
}
const actObj=()=>({id:selected,pos,mode,target});
const distance=(x,y)=>Math.abs(x%7-y%7)+Math.abs(Math.floor(x/7)-Math.floor(y/7));
function threatCells(enemy){
 if(!enemy)return [];
 const fake={...G.b,side:1,units:G.b.units.map(w=>w===enemy?{...w,done:false}:w)};
 const steps=[enemy.pos,...War.moves(fake,enemy.id)];
 return Array.from({length:49},(_,n)=>n).filter(n=>steps.some(p=>distance(p,n)<=enemy.range+Number(enemy.kind===5&&enemy.cd<=1)));
}
function man(u){
 return `<span class="pawn ${u.side?'opponent':''} ${u.done&&!u.side?'spent':''}" data-id="${u.id}">
 <span class="doll">${Ink.man(u.kind,u.side,u.boss)}</span>
 <i class="abbrev">${u.mark?'旗':u.boss?'帅':K[u.kind].name[0]}</i>
 ${u.charged?'<i class="chargeMark">蓄</i>':u.snared?'<i class="chargeMark">缚</i>':''}${u.guard?'<i class="guardMark">守</i>':u.done&&!u.side?'<i class="guardMark">✓</i>':''}
 <span class="barhp"><span style="width:${100*u.hp/u.max}%"></span></span></span>`
}
function grid(){
 const b=G.b,deploy=screen==='deploy',u=soldier(selected),foe=soldier(threat),manual=!deploy&&!auto&&!b.side&&!b.result;
 const show=manual&&u&&!u.done&&!foe;
 const movable=show?War.moves(b,selected):[];
 const valid=show?War.targets(b,selected,mode,pos):[];
 const danger=threatCells(foe);
 const route=show?War.route(b,selected,pos):[];
 const all=living();
 return b.terrain.map((t,p)=>{
  const station=deploy&&p>=35&&t!==3&&t!==5;
  const w=all.find(v=>(v===u&&!deploy?pos:v.pos)===p);
  const predicted=show&&w&&valid.includes(p);
  const label=War.tiles[t].name+(w?' '+w.name+' '+w.hp+'兵力':'')+(predicted?' 可选目标':movable.includes(p)?' 可移动':'');
  const cl=['cell',b.mission==='escape'&&p<7?'goal':'',w?.mark?'flagged':'',station?'station':'',w===u&&u?'sel':'',w===foe&&foe?'inspected':'',movable.includes(p)&&!w?'can':'',danger.includes(p)?'threat':'',predicted?w.side?'foe':'friend':'',p===target?'aim':'',route.includes(p)&&p!==pos?'onpath':''].join(' ');
  return button('cell '+p,`<span class="soil">${Ink.land(t,p)}</span>${w?man(w):''}${!deploy&&u&&pos!==u.pos&&p===u.pos?'<i class="undoMarker">撤</i>':''}${predicted?'<i class="cross"></i>':''}`,cl,`aria-label="${label}" data-n="${p}"`)
 }).join('')
}
function unitPanel(u,deploy){
 if(!u)return '';
 const k=K[u.kind],t=War.tiles[G.b.terrain[u.id===selected&&pos>=0?pos:u.pos]];
 return `<div class="row profile">
 ${u.hero>=0?face(u.hero,'',54):u.boss?'<span class="portrait bossFace" style="--pos:'+chap()*100/3+'%"></span>':'<div class="foeFig">'+Ink.man(u.kind,1,u.boss)+'</div>'}
 <div class="grow"><div class="pair"><div class="row"><b>${u.name}</b>${tag(k.name,!!u.side)}</div>
 <strong class="${u.side?'red':'jade'}">${u.hp} / ${u.max}</strong></div>
 <div class="pair smstat"><span>攻 ${u.atk}　射程 ${u.range}　移 ${u.move}</span>${button('tile '+G.b.terrain[u.id===selected?pos:u.pos],t.name+' ›','terrainName')}</div></div></div>`
}
function battlePanel(deploy){
 const b=G.b,u=soldier(selected),op=soldier(threat);
 if(op)return `${unitPanel(op)}<p class="instruction">朱色为其移动后的攻击范围。${K[op.kind].skill} · ${K[op.kind].skillDesc}</p>${button('unsee','返回我军','btn full teal')}`;
 if(deploy)return `${unitPanel(u,true)}<p class="instruction">点选我军，再点青色格移位或互换。也可以直接开战。</p><div class="row">${button('toCamp','回营调兵','btn grow')}${button('fight',icon('sword')+' 开战','btn main grow')}</div>`;
 if(auto||b.side||b.result||!u){
  const l=G.log.slice(-2);
  return `<div class="autoInfo"><b>${b.result?b.result==='win'?'旗开得胜':'我军撤退':b.side?'敌军行动':'我军自动行动'}</b><p>${l.join('<br>')||'布阵已定，等待行动'}</p></div>${auto?button('auto','切回手动','btn main full'):button('log','查看战报','btn full')}`
 }
 const k=K[u.kind],valid=War.targets(b,selected,mode,pos),heal=u.kind===4&&mode==='skill';
 const feedback=target>=0?War.preview(b,actObj()):mode==='skill'?k.skillDesc:valid.length?'点选红框敌军，预览伤害后出击。':pos===u.pos?'点青色格移动，点敌军查看威胁。':'范围内无敌军。可防守或重新走位。';
 const choose=target>=0,advanced=pos!==u.pos;
 const text=mode==='hit'?'出击':heal?'治疗':'施展';
 return `${unitPanel(u)}<div class="instruction ${choose?'damage':''}">${choose?'<b>'+living().find(w=>(w===u?pos:w.pos)===target)?.name+'</b>　':''}${feedback}${mode==='skill'&&!valid.length?' · 无目标':''}</div>
 <div class="commands">
 ${button('mode hit','普攻','btn '+(mode==='hit'?'teal':''))}
 ${button('mode skill',k.skill+(u.cd?' '+u.cd:''),'btn '+(mode==='skill'?'teal':''),u.cd?'disabled':'')}
 ${choose?button('cancelAim','取消','btn'):button('guard','防守','btn')}
 ${choose?button('attack',text,'btn main'):advanced?button('undo','撤步','btn'):button('suggest','建议','btn')}</div>`
}
function drawBattle(){
 const b=G.b,deploy=screen==='deploy';
 if(!deploy&&b.result){return settle()}
 const friendly=living(0),enemy=living(1);
 if(!deploy&&(!soldier(selected)||soldier(selected).done))selectUnit(friendly.find(w=>!w.done));
 if(!deploy&&(auto||b.side))selectUnit(null);
 const u=soldier(selected),details=u?H[u.hero]:null;
 const obj=b.mission?b.mission==='escape'?'冲到上沿 '+b.escaped+'/'+b.required:b.objective:b.bossDesc?'击破 '+bosses[chap()]:'歼灭敌军';
 const quick=deploy?'阵前布兵':(b.side?'敌军':'我军')+' · '+b.turn+' / '+b.maxTurn+' 回合';
 el.innerHTML=`<section class="battle">
 <header class="bar fightBar"><div class="row">${tool('pause','log','战场菜单')}<div><b>${places[G.stage-1]}</b> <small>${G.stage}/12</small><div class="objective">${obj}${b.mission?'':' · '+enemy.length+' 队'}</div></div></div>
 <div class="row">${deploy?button('team','军阵','mini'):button('speed',speed+'×','mini')+button('auto',auto?'接管':'自动','mini '+(auto?'main':''))}${tool('help','help','行军手册')}</div></header>
 <div class="field"><div class="boardWrap">
 <div class="pair warInfo"><b class="${b.side?'red':'jade'}">${quick}</b><div class="row">${b.weather?button('weather',b.weather.name+' ›','weather'):''}${b.bossDesc?button('boss','首领 ›','weather red'):''}<span class="jade">我 ${friendly.length}</span><span class="red">敌 ${enemy.length}</span></div></div>
 <div class="board">${grid()}</div>
 </div><aside class="sidePanel">
 ${b.bossDesc&&deploy?`<div class="surface bossBio"><div class="bossArt" style="--pos:${chap()*100/3}%"></div><div><b>${b.bossDesc.split(' · ')[0]}</b><p>${b.bossDesc.split(' · ')[1]}</p></div></div>`:''}
 <section class="surface controls">${battlePanel(deploy)}</section>
 <div class="strip">${friendly.map(w=>button('pickUnit '+w.id,face(w.hero)+`<span>${w.name} ${w.hp}</span>`,'unitChip '+(u===w?'current ':'')+(w.done?'acted':''))).join('')}</div>
 <div class="surface notes"><div class="pair"><h3>${details?details.name+' · 天赋':'战场记录'}</h3>${button('team','军阵 ›','navbtn')}</div>
 ${details?`<p>${details.desc}</p><p><b>${K[u.kind].skill}</b> · ${K[u.kind].skillDesc}</p>`:''}
 ${b.weather?'<p><b>'+b.weather.name+'</b> · '+b.weather.desc+'</p>':''}
 ${b.bossDesc&&!deploy?'<p class="red">'+b.bossDesc+'</p>':''}
 <div class="line"></div><p>${G.log.slice(-3).join('<br>')||'林地减伤 3 点，高地增伤 3 点。'}</p>
 </div>
 <div class="pair util">${button('log','战报','navbtn')}${button('team','军阵','navbtn')}${!deploy?button('endTurn','全军防守','navbtn',auto||b.side?'disabled':''):button('help','规则','navbtn')}${soundBtn()}</div>
 </aside></div></section>`;
 armAI()
}
function cell(p){
 const b=G.b,d=screen==='deploy',u=soldier(selected);
 if(!d&&(auto||b.side||b.result))return;
 const w=living().find(w=>(w===u&&!d?pos:w.pos)===p);
 if(!d&&u&&War.targets(b,selected,mode,pos).includes(p)){
  threat=-1;if(target===p)return execute(actObj());target=p;return drawBattle()
 }
 if(w?.side){threat=threat===w.id?-1:w.id;target=-1;return drawBattle()}
 threat=-1;
 if(d&&!u&&w){selectUnit(w);return drawBattle()}
 if(d&&u&&p>=35&&![3,5].includes(b.terrain[p])){
  if(w&&w!==u){w.pos=u.pos;u.pos=p;selectUnit(null)}
  else if(w===u)selectUnit(null);
  else{u.pos=p;selectUnit(u)}
  save();return drawBattle()
 }
 if(w){if(w.done)return inspect(w);selectUnit(w);return drawBattle()}
 if(!d&&u&&(u.pos===p||War.moves(b,selected).includes(p))){pos=p;target=-1;return drawBattle()}
 if(target>=0){target=-1;return drawBattle()}
 const t=War.tiles[b.terrain[p]];notice(t.name+' · '+t.desc);drawBattle()
}
function inspect(w){
 modal(w.name,unitPanel(w)+`<div class="line"></div><p>${H[w.hero]?.desc||''}</p><p>${K[w.kind].name} · ${K[w.kind].desc}</p><p>${K[w.kind].skill} · ${K[w.kind].skillDesc}</p>${w.gear>=0?'<p>'+E[w.gear].name+' · '+E[w.gear].desc+'</p>':''}`)
}
function execute(a){
 const b=G.b;if(frozen||!War.preview(b,a))return;
 const led=soldier(a.id),origin=led.pos,trail=War.route(b,a.id,a.pos);
 const old=b.units.map(u=>({...u}));const shown=selected===a.id?pos:origin;
 if(!b.side&&auto)G.usedAuto=true;const notes=War.act(b,a);if(a.mode!=='guard'&&a.mode!=='skill'||a.mode==='skill'&&led.kind!==4)playFx('hit');
 G.log.push(...notes);G.log=G.log.slice(-40);
 save();selected=-1;pos=target=threat=-1;mode='hit';
 if(!b.result)drawBattle();else{
  const board=el.querySelector('.board');if(board)board.innerHTML=grid()
 }
 const board=el.querySelector('.board');
 if(board){
  const size=board.querySelector('.cell').getBoundingClientRect().width;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const duration=reduced?0:Math.round(370/speed);
  const doll=board.querySelector('[data-id="'+a.id+'"] .doll');
  const shift=(p,q)=>'translate('+((p%7-q%7)*size)+'px,'+((Math.floor(p/7)-Math.floor(q/7))*size)+'px)';
  if(duration&&a.mode!=='guard'&&a.target!=null&&a.target!==a.pos){
   const line=document.createElement('span');line.className='strike'+(a.mode==='skill'&&led.kind===4?' restore':'');
   const dx=(a.target%7-a.pos%7)*size,dy=(Math.floor(a.target/7)-Math.floor(a.pos/7))*size;
   line.style.left=(a.pos%7+.5)*size+'px';line.style.top=(Math.floor(a.pos/7)+.43)*size+'px';board.append(line);
   const ang=' rotate('+Math.atan2(dy,dx)+'rad)';
   line.animate([{transform:'translate(-50%,-50%)'+ang,opacity:0},{opacity:1,offset:.2},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))'+ang,opacity:1}],{duration:duration*.65,easing:'ease-in'}).onfinish=()=>line.remove()
  }
  if(doll&&duration){
   const path=(shown===origin?[origin,...trail]:[shown]).map(p=>({transform:shift(p,a.pos)}));
   if(a.mode!=='guard')path.push({transform:'translate('+Math.sign(a.target%7-a.pos%7)*16+'%,'+Math.sign(Math.floor(a.target/7)-Math.floor(a.pos/7))*16+'%) scale(1.09)'});
   path.push({transform:'none'});doll.animate(path,{duration,easing:'ease-in-out'})
  }
  for(let i=0;i<old.length;i++){
   const v=b.units[i],delta=v.hp-old[i].hp;if(!delta)continue;
   const sq=board.querySelector('[data-n="'+v.pos+'"]');
   if(!sq)continue;
   const number=document.createElement('span');number.className='pop '+(delta<0?'hurt':'cure');
   number.textContent=(delta>0?'+':'')+delta;if(!v.hp)number.textContent=v.escaped?'突围':number.textContent+' 破';
   sq.append(number);setTimeout(()=>number.remove(),850);
   const hit=sq.querySelector('.doll');
   if(hit&&duration)hit.animate([{filter:'brightness(1.7)',transform:'translateX(-7%)'},{transform:'translateX(6%)'},{transform:'none'}],{duration:duration*.7,delay:duration*.35});
  }
 }
 armAI()
}
function battleControl(a,p){
 if(screen!=='fight'&&screen!=='deploy')return;
 const b=G.b,i=+p,u=soldier(selected);
 if(b.result)return;
 switch(a){
 case 'pause':
  return modal('战场暂停',`<div class="stack"><p>第 ${G.stage} 战 · ${orders[G.difficulty]} · 重整 ${G.tries} 次</p>${button('close','继续战斗','btn main')}${button('team','查看军阵')}${button('share','分享本局挑战')}${button('home',savedOk?'存档并返回首页':'返回首页')}</div>`);
 case 'log':return modal('本场战报','<p>'+(G.log.slice().reverse().join('<br>')||'还未交战')+'</p>');
 case 'boss':return modal('首领情报',`<div class="bossArt large" style="--pos:${chap()*100/3}%"></div><p>${b.bossDesc}</p>`);
 case 'weather':return modal(b.weather.name,'<p>'+b.weather.desc+'</p>');
 case 'tile':return notice(War.tiles[i].name+' · '+War.tiles[i].desc);
 case 'toCamp':resetBattleUI();G.b=null;return go('camp');
 case 'fight':resetBattleUI();G.log=[];return go('fight');
 case 'auto':auto=!auto;selectUnit(null);return drawBattle();
 case 'speed':speed=speed===1?2:speed===2?4:1;put('qyzl:speed',speed);return drawBattle();
 case 'pickUnit':{const w=soldier(i);if(!w)return;if(w===u||w.done||auto||b.side)return inspect(w);selectUnit(w);return drawBattle()}
 case 'cell':return cell(i);
 case 'unsee':threat=-1;return drawBattle();
 }
 if(!u||b.side||auto||screen!=='fight')return;
 switch(a){
 case 'mode':mode=p;target=-1;break;
 case 'undo':pos=u.pos;target=-1;break;
 case 'cancelAim':target=-1;break;
 case 'guard':return execute({id:selected,pos,mode:'guard'});
 case 'attack':return execute(actObj());
 case 'suggest':{
  const hint=War.ai(b);selectUnit(soldier(hint.id));pos=hint.pos;mode=hint.mode==='guard'?'hit':hint.mode;target=hint.target??-1;
  notice(hint.mode==='guard'?'建议在此防守':'建议已标出，可确认或改动');break
 }
 case 'endTurn':return confirmDo('全军防守','尚未行动的队伍将原地防守，随后由敌军行动。','skip','防守');
 case 'skip':{
  closeModal();
  for(const v of living(0).filter(w=>!w.done))G.log.push(...War.act(b,{id:v.id,pos:v.pos,mode:'guard'}));
  G.log=G.log.slice(-40);save();selectUnit(null);break
 }
 }
 drawBattle()
}
title();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
