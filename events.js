/* 群英逐鹿 · 行军见闻。按战局种子无放回抽取，读档、换路、重整不会重抽。 */
(function(root){
 'use strict';
 function scene(){
  const pick=(a,n)=>a.length?a[roll(n)%a.length]:undefined;
  const spare=G.inventory[0], old=G.laws.length?pick(G.laws,836):null;
  const captain=G.team[0], deputy=G.team[1+roll(837)%Math.max(1,G.team.length-1)];
  const absent=ids(H).filter(i=>!G.team.some(t=>t.hero===i));
  const unseen=ids(L).filter(i=>!G.laws.includes(i));
  const action=(name,desc,tip,apply,off=false)=>({name,desc,tip,apply,off});
  const pay=(name,desc,cost,run)=>action(name,desc,cost?'−'+cost+' 银':'交换',()=>{
   G.gold-=cost;
   return run();
  },G.gold<cost);
  const earn=(name,desc,n)=>action(name,desc,'+'+n+' 银',()=>{
   G.gold+=n;return '军饷增加 '+n+' 银';
  });
  function equip(i,cost,name){
   return pay(name+' · '+E[i].name,E[i].desc+'。收入行囊。',cost,()=>{
    G.inventory.push(i);return E[i].name+'已入行囊，点将领可换装';
   });
  }
  function study(preferred){
   const i=pick(preferred.filter(i=>unseen.includes(i)),839)??pick(unseen,840);
   const swap=G.laws.length>=5;
   return pay('研习《'+L[i].name+'》',L[i].desc+(swap?'。替换《'+L[old].name+'》。':''),swap?15:55,()=>{
    if(swap)G.laws[G.laws.indexOf(old)]=i;
    else G.laws.push(i);
    return '已习得《'+L[i].name+'》';
   });
  }
  function trade(i){
   if(spare==null||spare===i)return equip(i,40,'请匠人打造');
   return action('用'+E[spare].name+'换'+E[i].name,'交出行囊里的闲置装备。新装备'+E[i].desc+'。','以物易物',()=>{
    G.inventory[0]=i;return '行囊中的'+E[spare].name+'已换成'+E[i].name;
   });
  }
  function transfer(i){
   const h=H[i];
   return pay(h.name+'接替'+H[deputy.hero].name,h.desc+'。原将离队，兵种和装备保留。',15,()=>{
    deputy.hero=i;return h.name+'已接掌所部';
   });
  }
  const scenes=[
   ()=>['炉火未熄','山坳里铁锤声不断。老匠人说，天亮前还能替大军赶一件军械。',
    trade(pick([0,8,14],850)),equip(pick([2,12],851),45,'定制'),earn('帮忙运炭','顺路送一车木炭上山，收下脚钱。',5)],
   ()=>['雪夜驿马','驿丞牵出一匹踏雪白马。马鞍里还藏着前任守将的行军手记。',
    equip(1,40,'买下白马'),study([0,1,13,17]),earn('替驿站递信','捎一封平安信到前营。',5)],
   ()=>{
    const [a,b]=sample(absent,2,843);
    return ['旧友来投',H[deputy.hero].name+'接到故里急信，想回乡守城。两位旧友愿意接印，需给原将备好盘缠。',
     transfer(a),transfer(b)];
   },
   ()=>{
    const aid=G.difficulty!==2&&G.tries<3;
    return ['杏林药庐','军医在竹林深处看见一面杏黄旗。药庐主人正带着弟子为伤兵换药。',
     aid?pay('请郎中随军','本局战败后，可额外重整一次。',80,()=>{
      G.tries++;return '重整次数增加 1';
     }):study([9,10,19]),equip(pick([4,10],852),40,'求取'),earn('帮药童晒药','趁日头好，把刚收的药草摊开。',5)];
   },
   ()=>['断简残编','雨水打湿了书箱。抄书人愿替军中修复一卷兵书，也在寻访失传的阵法。',
    study([4,11,12,23]),old==null?earn('整理竹简','按篇次排好散落的竹简。',6):
     action('让出《'+L[old].name+'》','失去这卷兵法，腾出一个兵法位置。','+35 银',()=>{
      G.laws.splice(G.laws.indexOf(old),1);G.gold+=35;return '已让出兵书，获得 35 银';
     })],
   ()=>['渡口急运','水位渐涨，两艘粮船搁在浅滩。船家要赶在日落前把粮食送到对岸。',
    earn('先送轻舟','运走已装好的粮袋，稳收脚钱。',7),
    action('租牛拖船','先付 10 银。半数机会两船皆过，收 36 银，否则无酬。','冒险',()=>{
     const ok=roll(844)%2===0;G.gold+=ok?26:-10;
     return ok?'两船皆过，净赚 26 银':'水涨太快，损失 10 银租金';
    },G.gold<10)],
   ()=>['落日校场','箭靶旁聚着十几名老卒。他们能听鼓齐射，也擅长在乱军中一箭破甲。',
    study([2,7,18]),equip(pick([5,11],853),45,'收购'),earn('回收流矢','拔出散落的箭头，交还校场。',5)],
   ()=>['烽台余烬','守卒指着山下的营垒，讲起当年如何以三十人挡住一队重骑。',
    study([6,8,14,15]),trade(7),earn('添柴报平安','给烽台补足柴草，领一份勤务饷。',5)],
   ()=>['山寺听棋','檐下两位老将以石为兵。黑子只剩三枚，竟把白子逼到绝境。',
    study([3,5,20,21,22]),equip(pick([6,13],854),45,'赎回旧物'),earn('拓下棋局','替寺中小僧把残局拓在纸上。',6)],
   ()=>{
    const i=pick(absent,846),h=H[i];
    return ['帐前比武',H[captain.hero].name+'举杯相邀，'+h.name+'却把酒盏放在了刀背上。“今日这场，赌个领兵的机会如何？”',
     transfer(i),trade(pick([3,9],855)),earn('办一场义演','开营让乡亲观武，收下乡老的犒赏。',5)];
   },
   ()=>{
    const i=spare??deputy.gear;
    const sell=i>=0?action('卖出'+E[i].name,(spare!=null?'交出行囊里的闲置装备。':'从'+H[deputy.hero].name+'身上卸下并卖出。'),'+35 银',()=>{
     if(spare!=null)G.inventory.shift();else deputy.gear=-1;
     G.gold+=35;return '已卖出'+E[i].name+'，获得 35 银';
    }):earn('替商队护行','陪车队走过盗匪出没的山口。',6);
    return ['山道行商','一队骡马在岔口歇脚。行商铺开油布，摆出刚从北地运来的货物。',
     sell,...sample(ids(E).filter(j=>j!==i),2,848).map(j=>equip(j,45,'购入'))];
   },
   ()=>{
    const exchange=G.difficulty!==2&&G.tries>0? action('调预备队押粮','本局失去 1 次重整机会，换取一笔军饷。','+50 银',()=>{
     G.tries--;G.gold+=50;return '重整次数减少 1，获得 50 银';
    }):study([1,9,16,19]);
    return ['辎重迟到','后队的牛车陷进泥里，押粮官正在找人护送下一批粮草。',
     exchange,earn('派人垫路','就地伐木垫路，收下押粮官的谢礼。',6)];
   }
  ];
  let event;
  for(let stage=G.stage-((G.stage-1)%scenes.length);stage<=G.stage;stage++){
   const n=stage===G.stage?roll(834):roll(834,G.seed,stage);
   event=scenes.splice(n%scenes.length,1)[0];
  }
  return event();
 }
 root.encounter=function encounter(p){
  if(!G||G.phase!=='camp'||G.visited===G.stage)return;
  const [title,story,...choices]=scene();
  if(p==null||p===''||Number.isNaN(p)){
   const offers=choices.map((v,i)=>offer(v,'event '+i,v.tip,false,v.off)).join('');
   return modal(title,'<p>'+story+'</p><div class="line"></div><div class="pair"><small>择一项，落定后不可更改</small>'+coin(G.gold)+'</div><div class="list">'+offers+'</div><div class="line"></div><div class="row">'+button('close','暂回军营','btn grow')+button('event '+choices.length,'放弃此事','btn grow')+'</div>');
  }
  const i=Number(p);
  if(!Number.isInteger(i)||i<0||i>choices.length||choices[i]?.off)return;
  const result=i===choices.length?'已辞别，继续行军':choices[i].apply();
  G.visited=G.stage;
  save();closeModal();camp();notice(result);
 };
})(window);
