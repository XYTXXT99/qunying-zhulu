// 从项目根目录运行 node tests/smoke.cjs，无需安装依赖。
'use strict';
const assert = require('node:assert/strict');
const W = require('../engine.js');
const copy = b => JSON.parse(JSON.stringify(b));
const general = (hero, gear = -1) => ({hero, kind: W.heroes[hero].kind, gear});

function reject(b, action) {
  const saved = copy(b);
  assert.equal(W.preview(b, action), '');
  assert.deepEqual(W.act(b, action), []);
  assert.deepEqual(b, saved, '非法操作改变了战局');
}

// 首回合手动控弓兵，交给自动模式，再于下一回合中途接管。
const first = W.create({team:[general(0),general(1)]});
const arrow = {id:1, pos:31, target:10, mode:'skill'};
assert.deepEqual(W.route(first, 1, 31), [38,31]); // 可以借道友军
assert.deepEqual(W.targets(first, 1, 'skill', 31), [10]); // 恰好三格
assert.deepEqual(W.targets(first, 1, 'skill', 37), []);   // 四格已超射程
reject(first, {...arrow, pos:37});
reject(first, {...arrow, pos:38, mode:'guard'}); // 不能停在友军格
reject(first, {...arrow, pos:49});
reject(first, {...arrow, target:8});
reject(first, {...arrow, id:2});
reject(first, {...arrow, target:38});
assert(W.act(first, arrow).length);
reject(first, arrow);
for (let n=0; first.turn===1; ++n) {
  assert(n<10 && !first.result);
  assert(W.act(first, W.ai(first)).length);
}
assert.equal(first.side, 0);
assert(first.units[1].cd>0);
assert(W.targets(first, 1, 'hit').includes(10));
assert.deepEqual(W.targets(first, 1, 'skill'), []);
reject(first, arrow); // 新回合可以普攻，但绝技仍在冷却
assert(W.act(first, {id:0, mode:'guard'}).length);
assert(first.units[0].guard);
assert(W.act(first, W.ai(first)).length);

// 固定站位，单独验证四章首领，避免依赖 AI 恰好触发某个招式。
for (const stage of [3,6,9,12]) {
  const b = W.create({stage, team:[general(8),general(4)]});
  const [a, other, boss] = b.units;
  assert(boss.boss);
  b.terrain.fill(0); b.weather=null;
  boss.pos=17; a.pos=24; other.pos=stage===9 ? 19 : 25;
  if (stage===6 || stage===9) {
    b.side=1;
    assert(W.act(b, {id:boss.id, mode:'hit', target:a.pos}).length);
    assert.equal(other.max-other.hp, stage===6 ? 5 : 6, '践踏或双箭伤害错误');
  } else {
    const {atk,move} = boss, count=b.units.length;
    const start = boss.hp = Math.floor(boss.max/2)+1;
    assert(W.act(b, {id:a.id, mode:'hit', target:boss.pos}).length);
    assert(boss.phase);
    if (stage===12) assert.equal(boss.hp, start-a.atk+12);
    assert(W.act(b, {id:other.id, mode:'hit', target:boss.pos}).length);
    assert.equal(b.units.length, count+(stage===3 ? 2 : 0), '援军只应出现一次');
    assert.equal(boss.atk, atk+(stage===12 ? 5 : 0));
    assert.equal(boss.move, move+(stage===12 ? 2 : 0));
  }
}

// 固定种子和一条成长路线，逐关验证标准难度。每一步同时从 JSON 存档重播。
let actions=0;
for (let stage=1; stage<=12; ++stage) {
  const size=[2,3,3,3,4,4,4,4,5,5,6,6][stage-1];
  const team=[0,1,2,5,3,4].slice(0,size).map((h,i)=>
    general(h, stage>[6,1,4,8,10,12][i] ? [2,0,5,3,6,7][i] : -1));
  const laws=[5,2,6,1,10].filter((_,i)=>stage>[2,3,5,7,9][i]);
  const opts={seed:197, stage, team, laws, difficulty:1};
  const b=W.create(opts);
  assert.deepEqual(b, W.create(opts));
  for (let n=0; !b.result; ++n) {
    assert(n<700, '行动未能终止');
    const saved=copy(b), action=W.ai(b);
    assert(W.preview(b, action));
    assert.deepEqual(b, saved, '预览改变了战局');
    assert.deepEqual(action, W.ai(saved));
    const log=W.act(b, action);
    assert(log.length);
    assert.deepEqual(log, W.act(saved, action));
    assert.deepEqual(saved, b, '读档后战局分叉');
    const alive=b.units.filter(u=>u.hp>0);
    assert.equal(new Set(alive.map(u=>u.pos)).size, alive.length);
    ++actions;
  }
  assert.equal(b.result, 'win', '第 '+stage+' 关未通关');
  assert.equal(W.ai(b), null);
}
// 新兵法与装备的叠加、代价和逐轮状态清理。
assert.equal(W.laws.length,24);
assert.equal(W.gears.length,16);
const hit=(id,target=17)=>({id,mode:'hit',target});
function scene(laws,gear=-1) {
  const b=W.create({team:[general(8,gear),general(4)],laws});
  b.terrain.fill(0);
  b.units.forEach((u,i)=>u.pos=[24,10,17,16][i]);
  return b;
}
{
  const b=scene([12,14,23],14), [a,c,e]=b.units;
  e.hp=e.max=80;
  assert.match(W.preview(b,hit(0)),/夹击.*23/);
  W.act(b,hit(0));
  assert.equal(e.move,0);
  assert.equal(e.hp,57);
  W.act(b,hit(1));
  assert.equal(e.hp,35); // 11 + 9 夹击 + 2 轮番强攻
  assert.deepEqual(W.moves(b,e.id),[]);
  for (const id of [2,3]) W.act(b,{id,mode:'guard'});
  assert.equal(e.move,2);
  assert(!e.focus);
}
{
  const b=scene([9,15],10), [a]=b.units;
  a.hp-=15;
  for(const id of [0,1,2,3]) W.act(b,{id,mode:'guard'});
  assert.equal(a.hp,a.max-4); // 连营 + 回春囊
  assert.match(W.preview(b,hit(0)),/伤害 9/); // (9 + 7) × 55%，向上取整
  W.act(b,hit(0));
  assert(!a.charged);
}
{
  const b=scene([5,16,19,22],15), [a,c,e,f]=b.units;
  c.pos=25; e.hp=1;
  W.act(b,{...hit(0),mode:'skill'});
  assert.equal(a.atk,12);
  assert.equal(a.cd,1);
  assert.equal(f.hp,f.max-5);
  assert(!a.done&&a.extra);
}
{
  const b=scene([13,17,20],9), [a,c,e,f]=b.units;
  c.pos=3; a.pos=45; // 走三格，身旁没有友军，叠加流云靴与风卷残云
  const attack={...hit(0),pos:24};
  assert.match(W.preview(b,attack),/伤害 20.*波及 1/);
  W.act(b,attack);
  assert.equal(e.max-e.hp,20);
  assert.equal(f.max-f.hp,5);
}
{
  const b=scene([8],12), [a,c,e]=b.units;
  W.act(b,{id:a.id,mode:'guard'});
  W.act(b,{id:c.id,mode:'guard'});
  assert.match(W.preview(b,hit(e.id,a.pos)),/反伤 14/);
  W.act(b,hit(e.id,a.pos));
  assert.equal(e.max-e.hp,14);
}
const team=[0,1,2,5,3,4].map((h,i)=>general(h,[12,3,9,11,10,15][i]));
const trade=W.create({team,laws:[17,18]});
assert.equal(trade.units[1].range,5);
assert.equal(trade.units[1].max,26+5-6);
assert.equal(trade.units[1].move,4);

// 天候由种子决定，前 3 战不受影响。周目重置关卡后，阵容和敌军强度保持可验证。
const seen=new Set();
for(let seed=1;seed<=100;seed++) {
  const opts={team,seed,stage:7}, b=W.create(opts);
  assert.equal(W.create({...opts,stage:3}).weather,null);
  assert.deepEqual(W.create(opts).weather,b.weather);
  if(!b.weather)continue;
  seen.add(b.weather.id);
  assert.equal(b.units[1].range,4+Number(b.weather.id===1));
  assert.equal(b.units[2].move,5-2*Number(b.weather.id===2));
}
assert.equal(seen.size,6);
for(const weather of W.weathers) {
  if([1,2].includes(weather.id))continue; // 射程与移动在上面已测
  const b=scene([],14), [a]=b.units;
  b.weather=weather;
  if(weather.id===0){a.kind=2; a.range=3; a.pos=38;}
  if(weather.id===3)b.terrain[24]=2;
  if(weather.id===5) {
    W.act(b,{...hit(0),mode:'skill'});
    assert.equal(a.cd,2);
  } else {
    const target=b.units[2];
    W.act(b,hit(0));
    assert.equal(target.max-target.hp,({0:7,3:21,4:17})[weather.id]);
  }
}
let previous;
for(const cycle of [0,1,3,8,999]) {
  const b=W.create({team,stage:12,cycle,laws:[13,14,17,20,21]});
  const boss=b.units.find(u=>u.boss);
  if(previous) assert(boss.max>previous.max&&boss.atk>=previous.atk);
  previous=copy(boss);
  assert.equal(W.create({team,cycle}).units.length,team.length+(cycle?6:2));
  for(let n=0;!b.result;n++) {
    assert(n<700);
    const a=W.ai(b);
    assert(W.preview(b,a));
    assert(W.act(b,a).length);
  }
}
// 战斗目标只在明确选路时生效。固定全防守，验证两波援军及第五轮结算时点。
{
  const b=W.create({team,stage:5,mission:'hold'}), count=b.units.length;
  assert.equal(b.maxTurn,5);
  for(let i=0;!b.result;++i){
    assert(i<100);
    const u=b.units.find(w=>w.side===b.side&&!w.done);
    W.act(b,{id:u.id,mode:'guard'});
    if(b.side===1)assert.equal(b.units.length,count+2*Math.floor(b.turn/2));
  }
  assert.equal(b.turn,5);
  assert.equal(b.result,'win');
}
{
  const b=W.create({team,stage:4,mission:'hunt'}), leader=b.units.find(u=>u.mark);
  const plain=W.create({team,stage:4});
  assert.equal(plain.mission,'');
  assert.equal(leader.atk,plain.units[leader.id].atk+4);
  assert.equal(b.units.filter(u=>u.mark).length,1);
  leader.pos=31; leader.hp=1;
  W.act(b,hit(0,31));
  assert.equal(b.result,'win');
  assert(b.units.some(u=>u.side&&u.hp>0));
}
{
  const b=W.create({team:team.slice(0,2),stage:7,mission:'escape'});
  for(const u of b.units)if(u.side)u.hp=0; // 清场以后仍须抵达北侧
  for(let i=0;!b.result;++i){
    assert(i<20);
    const a=W.ai(b);
    assert(W.act(b,a).length);
    assert.equal(b.side,0);
  }
  assert.equal(b.result,'win');
  assert.equal(b.escaped,2);
  assert(b.units.filter(u=>!u.side).every(u=>u.escaped&&u.pos<7));
}
for(const [stage,mission] of [[4,'hunt'],[5,'hold'],[7,'escape'],[8,'hunt'],[10,'hold'],[11,'escape']]){
  const b=W.create({team,stage,mission,seed:197,laws:[5,6,10,13,18]});
  for(let i=0;!b.result;++i){
    assert(i<700);
    const a=W.ai(b), restored=copy(b);
    assert.deepEqual(W.act(b,a),W.act(restored,a));
    assert.deepEqual(b,restored);
  }
  assert.equal(b.result,'win',mission);
}
console.log('通过 · 四章十二战 · '+actions+' 步存档重播 · 手动接管 · 射程与非法操作 · 四名首领 · 战术连锁 · 六种天候 · 无尽周目 · 斩将、坚守与突围');
