/* 群英逐鹿 · 战棋引擎。所有局面均可直接 JSON 序列化。 */
(function (root) {
  'use strict';
  const ALL = Array.from({length: 49}, (_, p) => p);
  const x = p => p % 7, y = p => Math.floor(p / 7);
  const dist = (p, q) => Math.abs(x(p) - x(q)) + Math.abs(y(p) - y(q));
  const around = ALL.map(p => ALL.filter(q => dist(p, q) === 1));

  function random(seed) {
    let state = 2166136261;
    for (const c of String(seed)) state = Math.imul(state ^ c.charCodeAt(0), 16777619);
    return () => {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  const entry = ([name,desc]) => ({name,desc});
  const heroes = [
    ['秦烈','相邻友军受到的直接伤害 −3',0],
    ['林晚晴','与目标每相距一格，伤害 +1',2],
    ['韩千军','本次每移动一格，伤害 +1',3],
    ['苏青竹','行动结束时，自己和相邻友军各回复 4',4],
    ['沈惊鸿','被射程内敌军攻击后反击 7 点，每轮一次',1],
    ['洛红衣','攻击半血及以下敌人时，伤害 +7',5],
    ['顾长风','相邻友军的攻击伤害 +3',5],
    ['燕回','移动至少两格时，伤害 +5',3],
    ['楚山','兵力上限 +12',0],
    ['温砚','绝技冷却少一回合，治疗量 +6',4],
    ['陆离','击破敌军可再次行动，每轮一次',2],
    ['萧霁','击破敌军时，全军回复 4',1]
  ].map(([name,desc,kind])=>({name,desc,kind}));
  const kinds = [
    ['盾兵','直接受伤 −2，善守前线','盾击','伤害 +2，击退一格，受阻再伤 5',44,9,1,2],
    ['枪兵','隔格刺敌，克制骑兵','贯日','伤害 +4，目标相邻的敌军受 6 点伤害',34,11,2,2],
    ['弓兵','远程射击，克制枪兵','箭雨','伤害 +1，目标相邻的敌军受 7 点伤害',26,9,3,2],
    ['骑兵','每移动一格伤害 +1，克制弓弩','突阵','伤害 +4，击杀后再次行动，每轮一次',36,10,1,4],
    ['医兵','攻击敌军，绝技治疗友方','回春','三格内友军或自身回复 15，相邻友军回复 5',30,8,2,2],
    ['弩兵','高伤穿甲，克制盾兵','穿云','额外射程 +1，伤害 +5',27,12,2,2]
  ].map(([name,desc,skill,skillDesc,hp,atk,range,move])=>({name,desc,skill,skillDesc,hp,atk,range,move}));
  const gears = [
    ['百炼刀','攻击 +3'],['踏雪驹','移动 +1'],['鱼鳞甲','受到的直接伤害 −2'],
    ['鹰目符','射程 +1'],['青玉佩','每次主动进攻后回复 5'],['破军弓','对满血敌军伤害 +6'],
    ['虎符','绝技冷却少一回合'],['玄铁盔','兵力上限 +14'],
    ['斩将刀','对首领和标记精锐伤害 +10'],['流云靴','移动至少三格，伤害 +6'],
    ['回春囊','防守时，自己和相邻友军各回复 5'],['狼牙箭','对受伤的敌军伤害 +4'],
    ['玄武盾','防守时受近身攻击会反击 9 点，每轮一次'],
    ['战鼓','相邻友军伤害 +3，多面战鼓不叠加'],
    ['短戟','贴身攻击时，伤害 +5'],['火药罐','进攻绝技额外波及相邻敌人 5 点']
  ].map(entry);
  const laws = [
    ['疾如风','全军移动 +1'],
    ['势如破竹','本次移动至少两格，伤害 +3'],
    ['万箭齐发','弓弩攻击时，另一队射程内的弓弩追射 5 点，每队每轮一次'],
    ['背水一战','己方半血及以下时，伤害 +6'],
    ['围而攻之','目标身旁每有一队其他友军，伤害 +3'],
    ['穷追猛打','击破敌军再行动一次，每队每轮至多一次'],
    ['固若金汤','全军受到的直接伤害 −2'],
    ['以逸待劳','原地攻击时，伤害 +4'],
    ['借力打力','被相邻敌人攻击后反击 5 点，每队每轮一次'],
    ['连营','防守时，自己和相邻友军各回复 6'],
    ['乘胜追击','每击破一队敌军，全军回复 3'],
    ['声东击西','攻击敌军时，目标相邻的敌军各受 3 点伤害'],
    ['轮番强攻','同一轮内，每多打同一目标一次，伤害 +2，最多 +6'],
    ['风卷残云','移动至少三格，目标相邻敌军各受 5 点伤害'],
    ['绊马索','命中的敌人下轮移动 −2，不叠加，最低为零'],
    ['蓄势待发','防守后，下次主动进攻伤害 +7，不叠加'],
    ['鸣金振旅','每击破一队，全军绝技冷却缩短一回合'],
    ['轻装疾行','全军移动 +1，兵力上限 −6'],
    ['百步穿杨','弓弩射程 +1，但贴身伤害 −4'],
    ['并肩作战','与友军相邻时施展绝技，冷却缩短一回合'],
    ['孤军深入','身边一格内没有友军时，伤害 +5'],
    ['以少胜多','存活的我军少于敌军时，伤害 +5'],
    ['越战越勇','每击破一队，出手者本战攻击 +3'],
    ['前后夹击','贴身攻击时，目标正后方有友军，伤害 +9']
  ].map(entry);
  const weathers = [
    ['浓雾','双方相距三格及以上，直接伤害 −5'],
    ['长风','双方弓弩射程 +1'],
    ['骤雨','双方骑兵移动 −2，林地额外减伤 2'],
    ['晴空','双方从高地出手，额外伤害 +4'],
    ['沙尘','双方贴身攻击伤害 +3'],
    ['凉夜','双方绝技冷却缩短一回合']
  ].map(([name,desc],id)=>({id,name,desc}));
  function weatherFor(seed,stage,cycle) {
    if(stage<4)return null;
    const rnd=random('weather:'+seed+':'+stage+':'+cycle);
    return rnd()<.65 ? {...weathers[Math.floor(rnd()*weathers.length)]} : null;
  }
  const bow = u => u.kind===2 || u.kind===5;
  function climate(b,u) {
    if(b.weather?.id===1&&bow(u))u.range++;
    if(b.weather?.id===2&&u.kind===3)u.move-=2;
    return u;
  }
  const bonds = [
    ['铁壁','盾、枪共两队时，全军兵力上限 +5'],
    ['齐射','弓、弩共两队时，弓弩伤害 +2'],
    ['奔袭','骑、医共两队时，全军移动 +1']
  ].map(entry);
  const tiles = [
    ['平原','通行无阻'],['林地','受到的直接伤害 −3'],['高地','直接伤害 +3'],
    ['深水','不可通行'],['木桥','横渡水面'],['山石','不可通行']
  ].map(entry);
  const chiefs = [
    ['石魁',0,'石魁 · 首次降至半血时召唤两队援军'],
    ['赫连骁',3,'赫连骁 · 攻击时，目标相邻部队受到 5 点践踏伤害'],
    ['白翎',2,'白翎 · 射程 +1，攻击时额外射伤另一队射程内的部队 6 点'],
    ['景昭',1,'景昭 · 首次降至半血时立即回复 12，攻击 +5，移动 +2']
  ];
  const alive = (b, side) => b.units.filter(u=>u.hp>0 && (side==null || u.side===side));
  const byId = (b,id) => b.units.find(u=>u.id===id && u.hp>0);
  const at = (b,pos) => b.units.find(u=>u.pos===pos && u.hp>0);
  const valid = p => Number.isInteger(p) && p>=0 && p<49;
  const pass = (b,p) => valid(p) && b.terrain[p]!==3 && b.terrain[p]!==5;
  const law = (b,u,i) => !u.side && b.laws.includes(i);
  const has = (b,u,i) => !u.side && b.bonds.includes(i);
  const canAct = (b,u) => !!u && u.hp>0 && !u.done && u.side===b.side && !b.result;

  const unit = (id,side,pos,name,hero,kind,gear,max,atk,range,move,boss=false) => ({
    id,side,pos,name,hero,kind,gear,hp:max,max,atk,range,move,done:false,cd:0,boss,
    guard:false,extra:false,counter:false,assist:false,phase:false
  });
  function battlefield(stage,rnd) {
    const map = Array(49).fill(0);
    const flip = rnd()<.5;
    function put(p,t) { map[flip?p+6-2*x(p):p] = t; }
    const type = stage===1 ? 0 : Math.floor(rnd()*5);
    if(type===1) {
      for(let p=21;p<28;p++) put(p,[22,25].includes(p)?4:3);
    } else if(type===2) {
      [16,18,30,32].forEach(p=>put(p,5));
    } else if(type===3) {
      [9,11,22,26,37,39].forEach(p=>put(p,5));
    } else if(type===4) {
      [14,15,16,23,30,31,32,33,34].forEach(p=>put(p,p===16||p===32?4:3));
    } else {
      [21,27].forEach(p=>put(p,5));
    }
    for(let p=7; p<42; p++) if(!map[p]) {
      const v=rnd();
      map[p] = v<.14?1:v<.25?2:0;
    }
    return map;
  }
  function spawnEnemy(b,pos,kind,boss=false,reinforcement=false) {
    const stats=kinds[kind], s=b.stage, d=b.difficulty;
    const coef=1+(d===0 ? -.145 : d===2 ? .1 : 0)+(b.elite ? .06 : 0)+Math.max(0,s-4)*.009;
    // 周目保留阵容。抬高前段战力下限，再分别线性提升兵力和攻击。
    const c=b.cycle||0, level=c ? Math.max(8,s) : s;
    const hp = Math.round(stats.hp*coef*(.72+.033*level)*(1+.08*c)*(boss?[1.38,2.25,3.24,2.3][s/3-1]:reinforcement ? .65 : 1));
    const atk = Math.round(stats.atk*coef*(.68+.032*level)*(1+.05*c))+(boss?2:0);
    const mob = unit(b.units.length,1,pos,boss?chiefs[s/3-1][0]:'敌'+stats.name,-1,kind,-1,hp,atk,stats.range+(boss&&s===9?1:0),stats.move,boss);
    b.units.push(climate(b,mob));
    return mob;
  }
  function create({team,stage=1,elite=false,seed=1,laws:cards=[],difficulty=1,cycle=0,mission=''}) {
    cycle=Math.max(0,Math.min(999,Math.floor(Number(cycle)||0)));
    const rnd=random(seed+'-'+stage+(cycle?'-'+cycle:''));
    const active = [[0,1],[2,5],[3,4]].map((a,i)=>team.filter(t=>a.includes(t.kind)).length>=2?i:-1).filter(i=>i>=0);
    const boss=stage%3===0;
    if(boss||!['hold','hunt','escape'].includes(mission))mission='';
    const b={stage,elite,seed,difficulty,cycle,weather:weatherFor(seed,stage,cycle),laws:[...cards],bonds:active,terrain:battlefield(stage,rnd),units:[],
        mission,turn:1,maxTurn:24,side:0,result:'',bossDesc:boss?chiefs[stage/3-1][2]:''};
    const front=[38,37,39,36,40,35,41,45,44,46], back=[45,44,46,43,47,42,48];
    team.slice(0,6).forEach(({hero,kind,gear=-1},id)=>{
      const k=kinds[kind];
      const pos=([0,1,3].includes(kind)?front:back).find(p=>pass(b,p)&&!at(b,p)) ?? 48;
      const hp=k.hp+(hero===8?12:0)+(gear===7?14:0)+(active.includes(0)?5:0)-(cards.includes(17)?6:0);
      const move=k.move+Number(gear===1)+Number(active.includes(2))+Number(cards.includes(0))+Number(cards.includes(17));
      const range=k.range+Number(gear===3)+Number(cards.includes(18)&&[2,5].includes(kind));
      b.units.push(climate(b,unit(id,0,pos,heroes[hero].name,hero,kind,gear,hp,k.atk+3*Number(gear===0),range,move)));
    });
    const count=(cycle ? 6+Number(stage>6) : [2,3,3,4,4,4,5,5,5,6,6,6][stage-1])+Number(elite&&!boss);
    const order=boss?[3,8,12,10,1,5,7,13,0,6]:[10,8,12,3,1,5,7,13,0,6];
    for(let i=0;i<count;i++) {
      const chief=boss&&i===0;
      const kind=chief?chiefs[stage/3-1][1]:stage===1&&!cycle?[1,2,0][i]:[0,1,2,3,5,0,1,2,3][Math.floor(rnd()*9)];
      const p=order.find(p=>pass(b,p)&&!at(b,p));
      spawnEnemy(b,p,kind,chief);
    }
    b.objective=boss?'击破 '+chiefs[stage/3-1][0]:'歼灭敌军';
    if(mission==='hunt'){
      const leader=alive(b,1).sort((a,c)=>y(a.pos)-y(c.pos)||Math.abs(x(a.pos)-3)-Math.abs(x(c.pos)-3))[0];
      leader.mark=true;
      leader.atk+=4;
      leader.max+=12;leader.hp=leader.max;
      b.objective='击破标记敌军';
    } else if(mission==='hold') {
      b.objective='坚守 5 回合或全歼';
      b.maxTurn=5;
    } else if(mission==='escape') {
      b.escaped=0; b.required=Math.min(2,team.length);
      b.objective=b.required+' 队抵达最上排';
    }
    return b;
  }

  // 可借道友军，不可在友军所在格停下。地图四向，攻击用曼哈顿距离。
  function paths(b,start,steps,side) {
    const d=Array(49).fill(Infinity), q=[start], blocked=new Set(alive(b,1-side).map(u=>u.pos));
    d[start]=0;
    for(let i=0;i<q.length;i++){
      const p=q[i];
      if(d[p]>=steps) continue;
      for(const n of around[p]) if(pass(b,n)&&d[n]===Infinity&&!blocked.has(n)) {
        d[n]=d[p]+1; q.push(n);
      }
    }
    return d;
  }
  function moves(b,id){
    const u=byId(b,id);
    return canAct(b,u)?movesForThreat(b,u):[];
  }
  // 返回不含起点、含终点的最短移动路径，供界面绘制路线或播放棋子移动。
  function route(b,id,p) {
    const u=byId(b,id);
    if(!canAct(b,u)||!pass(b,p)||at(b,p))return [];
    const d=paths(b,u.pos,u.move,u.side), steps=[];
    if(d[p]===Infinity)return steps;
    while(p!==u.pos) {
      steps.unshift(p);
      p=around[p].find(q=>d[q]===d[p]-1);
    }
    return steps;
  }
  function rangeOf(u,mode) {
    return mode==='skill' ? u.kind===4?3:u.range+Number(u.kind===5) : u.range;
  }
  function targetList(b,u,mode,p) {
    if(!['hit','skill'].includes(mode)||mode==='skill'&&u.cd>0) return [];
    const heal=mode==='skill'&&u.kind===4;
    return alive(b,heal?u.side:1-u.side).filter(v=>
      dist(p,v===u?p:v.pos)<=rangeOf(u,mode) && (!heal||v.hp<v.max||alive(b,u.side).some(w=>w.hp<w.max&&dist(w===u?p:w.pos,v===u?p:v.pos)===1))
    ).map(v=>v===u?p:v.pos);
  }
  function targets(b,id,mode='hit',pos) {
    const u=byId(b,id);
    if(!canAct(b,u)) return [];
    return targetList(b,u,mode,pos??u.pos);
  }
  function check(b,a) {
    if(!a) return false;
    const u=byId(b,a.id);
    if(!canAct(b,u))return false;
    const p=a.pos??u.pos;
    return (p===u.pos||moves(b,u.id).includes(p))&&(a.mode==='guard'||targetList(b,u,a.mode,p).includes(a.target));
  }
  // 由同一个结算计划驱动预览、执行和 AI，避免预览与实战不符。
  function plan(b,u,p,mode,target,steps) {
    const skill=mode==='skill', heal=skill&&u.kind===4;
    const v=mode==='guard'?null:target===p?u:at(b,target);
    const friends=alive(b,u.side), foes=alive(b,1-u.side);
    const here=w=>w===u?p:w.pos;
    const z={u,p,mode,v,steps,damage:0,push:null,splash:[],heals:[],counter:0,assist:null,bonus:0,adv:false};
    const adjacent=friends.some(w=>w!==u&&dist(w.pos,p)===1);
    if(skill)z.cooldown=Math.max(1,3-Number(u.hero===9)-Number(u.gear===6)
      -Number(law(b,u,19)&&adjacent)-Number(b.weather?.id===5));
    function healTo(w,n){
      if(w.hp<w.max)z.heals.push([w,Math.min(n,w.max-w.hp)]);
    }
    if(mode==='guard'||heal) {
      if(heal) {
        healTo(v,15+(u.hero===9?6:0));
        friends.filter(w=>dist(here(w),target)===1).forEach(w=>healTo(w,5));
      } else if(law(b,u,9)||u.gear===10) {
        const recovery=(law(b,u,9)?6:0)+(u.gear===10?5:0);
        friends.filter(w=>dist(here(w),p)<=1).forEach(w=>healTo(w,recovery));
      }
      return z;
    }
    const d=dist(p,target);
    let damage=u.atk;
    if(skill) damage+=[2,4,1,4,0,5][u.kind];
    if(u.kind===3) damage+=steps;
    if(u.kind===1&&v.kind===3||u.kind===2&&v.kind===1||u.kind===5&&v.kind===0||u.kind===3&&[2,5].includes(v.kind)) {
      z.adv=true; damage+=3;
    }
    if(u.hero===1)damage+=d;
    if(u.hero===2)damage+=steps;
    if(u.hero===5&&v.hp*2<=v.max) damage+=7;
    if(u.hero===7&&steps>=2)damage+=5;
    if(u.gear===5&&v.hp===v.max)damage+=6;
    if(u.gear===8&&(v.boss||v.mark))damage+=10;
    if(u.gear===9&&steps>=3)damage+=6;
    if(u.gear===11&&v.hp<v.max)damage+=4;
    if(u.gear===14&&d===1)damage+=5;
    if(friends.some(w=>w!==u&&w.gear===13&&dist(w.pos,p)===1))damage+=3;
    if(friends.some(w=>w!==u&&w.hero===6&&dist(w.pos,p)===1))damage+=3;
    if(foes.some(w=>w!==v&&w.hero===0&&dist(w.pos,target)===1))damage-=3;
    if(law(b,u,1)&&steps>=2)damage+=3;
    if(law(b,u,3)&&u.hp*2<=u.max)damage+=6;
    if(law(b,u,4))damage+=3*friends.filter(w=>w!==u&&dist(w.pos,target)===1).length;
    if(law(b,u,7)&&!steps)damage+=4;
    if(law(b,u,12))damage+=Math.min(6,2*(v.focus||0));
    if(law(b,u,15)&&u.charged)damage+=7;
    if(law(b,u,18)&&bow(u)&&d===1)damage-=4;
    if(law(b,u,20)&&!adjacent)damage+=5;
    if(law(b,u,21)&&friends.length<foes.length)damage+=5;
    const behind=2*target-p;
    if(law(b,u,23)&&d===1&&dist(target,behind)===1&&friends.some(w=>w!==u&&w.pos===behind)){
      damage+=9;z.flank=true;
    }
    if(law(b,u,14)&&!v.snared)z.snare=Math.min(v.move,2);
    if(has(b,u,1)&&[2,5].includes(u.kind)) damage+=2;
    if(law(b,v,6))damage-=2;
    if(v.gear===2)damage-=2;
    if(v.kind===0)damage-=2;
    if(b.terrain[p]===2)damage+=b.weather?.id===3?7:3;
    if(b.terrain[target]===1)damage-=b.weather?.id===2?5:3;
    if(b.weather?.id===0&&d>=3)damage-=5;
    if(b.weather?.id===4&&d===1)damage+=3;
    if(v.guard) damage=Math.ceil(damage*.55);
    if(skill&&u.kind===0) {
      const delta=x(target)!==x(p)?Math.sign(x(target)-x(p)):7*Math.sign(y(target)-y(p));
      const next=target+delta;
      if(pass(b,next)&&dist(target,next)===1&&!at(b,next)) z.push=next;
      else {damage+=5;z.blocked=true;}
    }
    z.damage=Math.max(1,damage);
    if(z.damage<v.hp&&law(b,u,2)&&[2,5].includes(u.kind)) {
      z.assist=friends.find(w=>w!==u&&!w.assist&&[2,5].includes(w.kind)&&dist(w.pos,target)<=w.range);
      z.bonus=z.assist?5:0;
    }
    if(!v.counter&&v.hp>z.damage+z.bonus){
      if(v.hero===4&&d<=v.range)z.counter+=7;
      if(law(b,v,8)&&d===1)z.counter+=5;
      if(v.gear===12&&v.guard&&d===1)z.counter+=9;
    }
    const splash=(skill&&u.kind===1?6:skill&&u.kind===2?7:0)+(law(b,u,11)?3:0)+(u.boss&&b.stage===6?5:0)
      +(law(b,u,13)&&steps>=3?5:0)+(skill&&u.gear===15?5:0);
    if(splash) foes.filter(w=>dist(w.pos,target)===1).forEach(w=>z.splash.push([w,splash]));
    if(u.boss&&b.stage===9) {
      const other=foes.filter(w=>w!==v&&dist(w.pos,p)<=u.range).sort((a,b)=>a.hp-b.hp)[0];
      if(other)z.splash.push([other,6]);
    }
    return z;
  }
  function preview(b,a) {
    if(!check(b,a))return '';
    const u=byId(b,a.id),p=a.pos??u.pos;
    const z=plan(b,u,p,a.mode,a.target,paths(b,u.pos,u.move,u.side)[p]);
    if(!z.v)return '防守 · 减伤 45%'+(z.heals.length?' · 回复 '+z.heals.reduce((n,[,v])=>n+v,0):'')+(law(b,u,15)?' · 蓄势':'');
    if(z.heals.length)return '回复 '+z.heals.reduce((n,[,v])=>n+v,0)+' · '+z.heals.length+' 队';
    const total=z.damage+z.bonus;
    return (z.flank?'夹击 · ':z.adv?'克制 · ':'')+'伤害 '+z.damage+(z.bonus?' + 5 追射':'')+(z.v.hp<=total?' · 击破':z.push!=null?' · 击退':z.blocked?' · 撞击':'')+(z.snare&&z.v.hp>total?' · 缚足':'')+(z.splash.length?' · 波及 '+z.splash.length+' 队':'')+(z.counter?' · 反伤 '+z.counter:'');
  }

  function nextTurn(b,log) {
    if(alive(b,b.side).some(w=>!w.done))return;
    b.side=1-b.side;
    if(b.side&&b.mission==='hold'&&(b.turn===2||b.turn===4)){
      const incoming=b.turn===2?[1,2]:[3,5];
      let added=0;
      for(const kind of incoming) {
        const p=[1,5,0,6,2,4,3,8,12,7,13,9,11,10,...ALL.slice(14)].find(q=>pass(b,q)&&!at(b,q));
        if(p==null)break;
        spawnEnemy(b,p,kind,false,true);
        ++added;
      }
      if(added)log.push('敌方增援 '+added+' 队');
    }
    // 突围时即便敌军被清空，也要走完最后一段路。
    if(b.side&&b.mission==='escape'&&!alive(b,1).length)b.side=0;
    if(!b.side){
      if(b.mission==='hold'&&b.turn>=5){
        b.result='win';log.push('坚守五轮，援军已至');return;
      }
      for(const w of alive(b,1)) {
        if(w.snared){w.move+=w.snared;delete w.snared;}
        delete w.focus;
      }
      b.turn++;
      if(b.turn>b.maxTurn) {
        b.turn=b.maxTurn;b.result='lose';log.push('粮草耗尽，我军撤退');return;
      }
    }
    for(const w of alive(b,b.side)){
      w.done=w.guard=w.extra=w.counter=w.assist=false;
      w.cd=Math.max(0,w.cd-1);
    }
  }
  function act(b,a) {
    if(!check(b,a))return [];
    const u=byId(b,a.id),p=a.pos??u.pos;
    const z=plan(b,u,p,a.mode,a.target,paths(b,u.pos,u.move,u.side)[p]);
    const v=z.v, skill=a.mode==='skill', log=[];
    u.pos=p;u.done=true;
    if(skill)u.cd=z.cooldown;
    let kills=0;
    function wound(w,n) {
      if(!w.hp)return;
      w.hp=Math.max(0,w.hp-n);
      if(!w.hp){
        if(w.side!==u.side)kills++;
        log.push(w.name+' 溃败');
      }
    }
    function restore(w,n) {
      if(w.hp>0)w.hp=Math.min(w.max,w.hp+n);
    }
    if(!v){
      u.guard=true;
      if(law(b,u,15))u.charged=true;
      log.push(u.name+(u.charged?' 固守蓄势':' 固守'));
    } else if(z.damage) {
      delete u.charged;
      log.push(u.name+' '+(skill?kinds[u.kind].skill:'进攻')+' · '+v.name+' −'+z.damage+(z.blocked?'（撞击）':z.flank?'（夹击）':''));
      wound(v,z.damage);
      if(z.assist){
        z.assist.assist=true;log.push(z.assist.name+' 追射 −5');wound(v,z.bonus);
      }
      if(v.hp>0&&z.push!=null){v.pos=z.push;log.push(v.name+' 被击退');}
      if(v.hp>0&&law(b,u,12))v.focus=(v.focus||0)+1;
      if(v.hp>0&&z.snare){
        v.snared=z.snare;v.move-=z.snare;
        log.push(v.name+' 移动 −'+z.snare);
      }
      for(const [w,n] of z.splash){
        log.push(w.name+' 受波及 −'+n);wound(w,n);
      }
      if(z.counter){
        v.counter=true;log.push(v.name+' 反击 −'+z.counter);wound(u,z.counter);
      }
      if(u.gear===4)restore(u,5);
      if(kills) {
        if(law(b,u,16))alive(b,u.side).forEach(w=>w.cd=Math.max(0,w.cd-kills));
        if(law(b,u,22)&&u.hp>0){u.atk+=3*kills;log.push(u.name+' 攻击 +'+3*kills);}
        const n=(u.hero===11?4:0)+(law(b,u,10)?3:0);
        if(n)alive(b,u.side).forEach(w=>restore(w,n*kills));
        if(u.hp>0&&!u.extra&&(u.hero===10||law(b,u,5)||skill&&u.kind===3)) {
          u.extra=true;u.done=false;log.push(u.name+' 乘势再动');
        }
      }
      const boss=alive(b,1).find(w=>w.boss);
      if(boss&&!boss.phase&&boss.hp*2<=boss.max){
        boss.phase=true;
        if(b.stage===3) {
          for(const kind of [1,2]){
            const pos=ALL.find(q=>pass(b,q)&&!at(b,q));
            if(pos!=null)spawnEnemy(b,pos,kind,false,true);
          }
          log.push('石魁呼来两队援军');
        }
        if(b.stage===12) {
          restore(boss,12);boss.atk+=5;boss.move+=2;
          log.push('景昭进入狂怒，兵力 +12');
        }
      }
    }
    if(z.heals.length) {
      z.heals.forEach(([w,n])=>restore(w,n));
      log.push(u.name+' 救援 · 共回复 '+z.heals.reduce((n,[,v])=>n+v,0));
    }
    if(u.hp>0&&u.hero===3)alive(b,u.side).filter(w=>dist(p,w.pos)<=1).forEach(w=>restore(w,4));
    if(b.mission==='escape'&&!u.side&&u.hp>0&&p<7){
      u.escaped=true;u.hp=0;u.done=true;
      ++b.escaped;log.push(u.name+' 突围成功 · '+b.escaped+'/'+b.required);
    }
    if(b.mission==='escape'){
      if(b.escaped>=b.required)b.result='win';
      else if(b.escaped+alive(b,0).length<b.required){b.result='lose';log.push('可突围队伍不足');}
    } else if(!alive(b,0).length)b.result='lose';
    else if(b.mission==='hunt'&&!alive(b,1).some(w=>w.mark))b.result='win';
    else if(!alive(b,1).length||b.bossDesc&&!alive(b,1).some(w=>w.boss))b.result='win';
    if(!b.result)nextTurn(b,log);
    return log;
  }

  // 评估完整的一次移动与招式。无目标时沿最短可行路径靠近，避免隔河徘徊。
  function ai(b) {
    if(b.result)return null;
    let best=null,score=-Infinity;
    const friends=alive(b,b.side), foes=alive(b,1-b.side);
    const goal=foes.find(v=>v.boss||v.mark);
    const escape=b.mission==='escape'&&!b.side;
    const exits=escape?ALL.slice(0,7).filter(q=>at(b,q)?.side!==1).map(q=>paths(b,q,49,0)):[];
    const toExit=p=>Math.min(y(p)+7,...exits.map(field=>field[p]));
    const fields=foes.map(v=>paths(b,v.pos,49,1-b.side));
    const reach=foes.map(v=>[v.pos,...movesForThreat(b,v)]);
    for(const u of friends) {
      if(u.done)continue;
      const cost=paths(b,u.pos,u.move,u.side);
      const support=u.kind===4||u.hero===3||u.hero===6||u.hero===0;
      for(const p of ALL) {
        if(cost[p]===Infinity||p!==u.pos&&at(b,p))continue;
        const danger=foes.reduce((acc,v,i)=>acc+Number(reach[i].some(q=>dist(q,p)<=rangeOf(v,v.cd?'hit':'skill'))),0);
        const near=foes.length?Math.min(...foes.map(v=>dist(v.pos,p))):0;
        const route=foes.length?Math.min(...foes.map((v,i)=>Math.min(fields[i][p],...around[p].map(q=>fields[i][q]+1),dist(v.pos,p)+7))):0;
        const neighbor=friends.filter(w=>w!==u&&dist(w.pos,p)===1).length;
        const terrain=b.terrain[p]===1?(b.weather?.id===2?2.8:1.7):b.terrain[p]===2?(b.weather?.id===3?3:1.2):0;
        const formation=(support ? 1.3 : 0.22)*neighbor;
        const risk=Math.min(danger,4)*(u.hp<=u.max*.3 ? 2 : u.range>=3 ? 1.4 : 0.6);
        const options=['guard','hit','skill'];
        for(const mode of options){
          const targets=mode==='guard'?[null]:targetList(b,u,mode,p);
          for(const target of targets){
            const z=plan(b,u,p,mode,target,cost[p]);
            const v=z.v;
            let value=terrain+formation-risk;
            if(mode==='guard') {
              const progress=route<=u.range?0:route-u.range;
              value+=-3.7*progress-.35*near;
              if(goal)value-=.35*dist(p,goal.pos);
              if(u.range===1)value+=.2;
              value+=z.heals.reduce((n,[,q])=>n+q*.25,0);
              if(u.hero===3)value+=Math.min(neighbor,2)*.5;
              if(law(b,u,15)&&!u.charged)value+=2;
              if(u.gear===12&&near<=2)value+=2;
            } else if(z.heals.length) {
              value+=z.heals.reduce((n,[w,q])=>n+q*(w.hp<=.4*w.max?1.45:.88),0)+1;
            } else {
              const dmg=z.damage+z.bonus;
              const lethal=dmg>=v.hp;
              value+=6+Math.min(dmg,v.hp)+.11*dmg;
              if(lethal)value+=12+(v===goal?200:0)+(u.hero===10||law(b,u,5)||mode==='skill'&&u.kind===3?6:0);
              if(v===goal)value+=11+dmg*.35;
              if(z.snare&&!lethal&&dist(p,v.pos)>v.range)value+=z.snare*1.5;
              if(mode==='skill'&&z.cooldown<3)value+=.6;
              value+=z.splash.reduce((n,[w,q])=>n+Math.min(w.hp,q)+(w.hp<=q?w===goal?200:10:0),0);
              if(z.counter)value-=z.counter*(u.hp<=z.counter?1.4:.65);
              if(mode==='skill'&&lethal&&u.atk>=v.hp&&!z.splash.length)value-=1;
              if(u.range>1)value+=near*.75;
              if(u.hero===3)value+=Math.min(neighbor,2);
              if(v.hp<v.max*.4)value+=2;
            }
            if(escape)value+=p<7?(mode==='guard'?10000:9000):18*(toExit(u.pos)-toExit(p));
            if(!b.side&&b.mission==='hold'&&b.turn===5){
              // 最后一轮只需存活，优先撤出射程、治疗和防守。
              value-=danger*10;
              if(mode==='guard')value+=29;
              if(z.heals.length)value+=12;
            }
            if(value>score){
              score=value;
              best={id:u.id,pos:p,mode,target};
            }
          }
        }
      }
    }
    return best;
  }
  function movesForThreat(b,u){
    const d=paths(b,u.pos,u.move,u.side);
    return ALL.filter(p=>d[p]!==Infinity&&!at(b,p));
  }
  const api={heroes,kinds,gears,laws,tiles,bonds,weathers,create,moves,route,targets,preview,act,ai};
  root.War=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
