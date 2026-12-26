/* 群英逐鹿 | 石青、朱砂和浅绛。自包含矢量棋子与地形。 */
(function (root) {
  'use strict';
  const svg = content => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round" style="display:block;overflow:hidden;pointer-events:none">'+content+'</svg>';
  const path = (d,c,s,w) => '<path d="'+d+'" fill="'+(c||'none')+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const line = (d,s,w) => path(d,'',s,w);
  const oval = (x,y,a,b,c,s,w) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
  const group = (tr,content) => '<g transform="'+tr+'">'+content+'</g>';
  const square = c=>path('M0 0H100V100H0Z',c);
  const rev = 'translate(100 0) scale(-1 1)';
  const at = (x,y,scale=1)=>'translate('+x+' '+y+') scale('+scale+')';
  const landCache = new Map(), manCache = new Map();
  function meadow(r, plain){
    let a=square(['#ede5c8','#ece4c6','#efe7cd','#f1e7cc'][r(4)]);
    a+=group(r(2)?'':rev, path('M0 0H100V19Q84 12 72 26T36 31Q18 26 0 41Z','#fbf4dc70')+
      path('M0 61Q19 45 50 69Q67 74 100 52V100H0Z','#b9c18f33')+
      path('M0 89L28 78L45 81L33 82L0 98M55 50L93 35L84 45Z','#d4c28540'));
    if(!plain) return a;
    for(let i=0;i<2;i++){
      const x=11+r(79),y=i*48+16+r(23);
      a+=group(at(x,y,.6+r(6)*.12),r(3)?
        path('M-2 2Q-2 -6 -7 -8Q-2 -8 0 -3L2 -12L3 -3L10 -8L4 2M-10 0L-14 -6L-7 0','#85935598')+
        line('M-12 4L5 3M7 2H13','#a5a05d82',1.6):
        path('M-7 0L-4 -6L2 -7L6 -1ZM10 2L11 -2L15 1','#aa9d79a6')+
        path('M-4 -6L2 -7L-2 -3L-7 0','#fff9d5be'));
    }
    return a+line('M15 51l6 -1m49 1l8 -2m-37 44l6 -2m7 -81l4 -1','#aa996353',1.6);
  }
  function pine(x,y,s,light){
    return group(at(x,y,s),oval(0,0,18,3,'#47634040')+
      path('M-3 1L0 -32L4 0Z','#754f36','#5b4a2e',1.4)+
      path('M0 -60Q-4 -47 -12 -43L-7 -43Q-10 -35 -18 -30L-10 -31Q-13 -24 -22 -20L-14 -20L-25 -13Q-9 -11 0 -16Q7 -12 22 -13L14 -20L21 -18Q13 -25 9 -32L17 -30Q7 -41 6 -44L10 -42Z',light?'#477953':'#2b5f51','#355441',1.8)+
      path('M0 -60L-12 -43L-3 -47L-16 -31L-4 -36L-19 -21L-6 -25L-22 -14L0 -21L-2 -28L5 -27L0 -37L4 -36L-1 -45L4 -43Z',light?'#91ae5e':'#649474')+
      path('M0 -60L-9 -46L-2 -50L0 -48L-10 -36L-3 -41L2 -39Z',light?'#e1d879':'#9ebc87')+
      line('M-9 -30L-3 -32M-14 -19L-4 -22M5 -18L11 -17','#d3de9c99',1.4));
  }
  function forest(r){
    return square('#d8dfbf')+path('M0 15L18 12L27 19L44 4L54 12L80 3L100 25V84L77 95L50 91L26 99L0 81Z','#96af7880')+
      group(r(2)?rev:'',pine(68,63,.88,1)+pine(22,67,.72,0)+pine(45,80,1.22,0)+pine(76,87,.89,1)+pine(20,91,.62,1))+
      line('M37 90l9 -1m10 5h7M2 78l6 -2m82 -7l6 -1','#547949',1.6);
  }
  function plateau(r){
    return meadow(r,false)+group(r(2)?rev:'',
      path('M5 68L12 43L24 25L41 22L48 14L76 18L87 36L96 62L80 70L70 82L30 87L24 78Z','#bd8d51','#916f45',2.6)+
      path('M5 68L12 43L20 39L13 65L26 70L38 55L36 79L42 84L30 85L24 77Z','#e0b475')+
      path('M58 62L71 49L70 74L78 62L86 36L96 61L80 69L70 82L57 84Z','#997044')+
      path('M12 43L24 25L41 22L48 14L76 18L87 36L74 54L51 63L32 59Z','#ecd18d','#9b7849',2.3)+
      line('M15 43L31 56L53 60L74 51L81 40M24 36L32 30L43 30','#fff5bc',3.3)+
      path('M32 44L49 28L68 41L61 43L49 36L37 47Z','#9a733d')+
      line('M12 55L19 60M47 72L52 73L60 70M81 63L88 57M32 91L57 89','#977347ab',2.3));
  }
  function water(r){
    let s=square('#87b9b4')+path('M0 23Q21 29 52 15T100 23V72Q73 62 49 80T0 72Z','#649f9f')+
      path('M0 0H100V7Q83 1 65 8T26 8L0 14ZM0 100H100V95L70 90L54 96L30 89L22 94L0 90Z','#c7dbbe');
    for(let i=0;i<5;i++)s+=group(at(3+r(64),17+15*i+r(7),.66+r(6)*.12),
      line('M-6 3Q4 -3 17 0T36 -2M20 5h9',i%2?'#cef0dd':'#b3daca',2.3)+
      line('M-10 8L4 7','#46828899',1.6));
    return s;
  }
  function bridge(r){
    let a=water(r)+path('M14 0H86V100H14Z','#6e5234');
    for(let y=0;y<100;y+=20){
      a+=group(at(0,y),path('M15 1H85V18L59 19L22 18L15 19Z',y%40?'#c3915c':'#dcab70','#725033',1.8)+
        line('M19 3H76M33 7L55 6','#f9d193',1.9)+line('M22 13L41 11M57 12H79','#a3754b',1.8));
    }
    const rail=path('M11 0H19V100H11Z','#896237','#513e29',2)+
      line('M13 0V100','#dfb475',2.5)+[7,50,93].map(y=>oval(15,y,7,6,'#efc783','#624429',2.3)+oval(15,y,2.8,2.1,'#aa7239')).join('');
    return a+rail+group(rev,rail);
  }
  function mountain(r){
    return meadow(r,false)+group(r(2)?rev:'',
      path('M0 61Q13 55 20 21L30 16L34 32L49 11L62 8L75 41L81 30L98 72L85 79L81 89L54 92L41 85L23 92L8 81L16 72Z','#73837a','#475e55',2.6)+
      path('M2 60L20 21L30 16L25 30L30 31L16 55L25 50L16 69ZM21 81L49 12L62 9L51 40L55 38L44 64L31 66L38 68L32 80ZM59 71L81 32L77 57L81 55L77 69Z','#bcc3aa')+
      path('M31 86L48 62L60 34L57 56L69 46L58 77L54 68L49 83L71 76L81 48L96 72L87 72L76 85L65 89L48 87L41 82Z','#466053')+
      path('M19 27L30 16L27 25L21 30L10 51ZM40 35L50 12L61 9L55 24L54 20L46 35L45 28ZM74 50L81 32L81 51L78 45Z','#f7edd0')+
      line('M12 82L27 79L39 68M30 62L43 34M64 18L69 43M57 62L52 73M18 55L8 70','#606c61',2.1)+
      path('M5 78L11 67L20 66L24 78ZM67 92L79 75L89 76L96 87Z','#97a590','#526858',2.5));
  }
  function land(t,p){
    const key=t*64+p;
    if(landCache.has(key))return landCache.get(key);
    let seed=(key+27)*12909;
    const r=n=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>16)%n;
    const content=svg(t===0?meadow(r,true):[null,forest,plateau,water,bridge,mountain][t](r));
    landCache.set(key,content);
    return content;
  }

  const ink='#282728', bronze='#b77839', gold='#ffda78', flax='#fff1c8', skin='#ffd4a3', wood='#90512d';
  const draw = (d,c,w=2.8)=>path(d,c,ink,w);
  const rod = (d,w=4,c=wood)=>line(d,ink,w+4)+line(d,c,w);
  const jewel = (x,y,r,c)=>oval(x,y,r,r,c,ink,1.8);
  const breeze = (x,y,angle)=>root.matchMedia && root.matchMedia('(prefers-reduced-motion:reduce)').matches?'':'<animateTransform attributeName="transform" type="rotate" values="0 '+x+' '+y+';'+angle+' '+x+' '+y+';0 '+x+' '+y+'" dur="2.4s" repeatCount="indefinite"/>';
  function man(kind,side,boss=false){
    const key=[kind,side,!!boss].join();
    if(manCache.has(key))return manCache.get(key);
    const [coat,deep,bright,cloth,trim]=side?['#c33c29','#6c201a','#ff7750','#5a342a','#ffc485']:['#088886','#0b4148','#48c9bb','#fff2cb','#eaf3cf'];
    const metal=boss?gold:coat, shadow=boss?bronze:deep;
    const healer=kind===4, horse=kind===3;
    let ground=oval(49,88,43,10,'#492c1b40')+
      oval(49,85,39,10,deep,ink,2.5)+oval(49,82,39,10,coat,boss?'#ffb931':ink,boss?4:2.5)+
      oval(49,82,32,6,deep,boss?gold:bright,2)+line('M27 89Q50 94 69 89',boss?gold:trim,2);
    function head(){
      const face=draw('M28 29Q24 46 31 49Q36 55 50 54Q61 53 63 45L62 29Z',skin)+
        path('M30 34L62 31L62 38L39 37L38 45L42 52L31 49Z','#e9a06c')+
        line(healer?'M39 39L44 40M54 39L59 38':'M38 38L45 40M54 39L60 36',ink,2.6)+
        oval(43,43,2.3,3.6,ink)+oval(56.5,42,2,3.4,ink)+
        line('M48 49L52 48','#83412a',1.7)+line('M36 46L39 46M59 45L60 45','#eb8e6d',2.3);
      let helmet='';
      if(healer||kind===2){
        helmet=draw('M34 20C21 13 34 1 45 7Q54 10 47 18Z',ink)+
          line('M32 10Q37 7 43 10','#7f6955',2.8)+
          rod('M31 17L51 13',3.5,healer?bright:gold)+
          draw('M28 48Q17 41 22 27Q27 15 42 16Q58 15 64 31Q57 29 53 26Q48 34 36 35L33 44L29 41Z','#3f302b')+
          path('M26 31Q30 19 43 20Q35 23 34 29Z','#83614b')+
          draw('M22 27Q44 31 62 24L65 31L57 33Q40 37 22 34Z',healer?flax:metal,2.4)+
          draw('M22 32Q15 37 18 45L25 39L28 44L30 33Z',coat,2.1);
        if(healer)helmet+=line('M46 30L56 28M50 24L52 34',coat,4);
        if(kind===2)helmet+=jewel(50,30,3.7,gold);
      }else{
        helmet='<g>'+breeze(43,19,7)+
          draw('M43 18Q40 6 30 11C21 18 11 11 5 19Q9 8 15 8L10 6Q33 -2 41 7Q48 12 47 18Z',boss?'#ffbe35':coat,2.1)+
          path('M38 8L15 10Q31 3 38 8Z',boss?flax:bright)+'</g>'+
          jewel(43,17,5,gold)+
          draw('M20 32Q23 14 42 14Q60 14 64 30L61 32L29 37L28 51L18 46Z',metal)+
          path('M21 35L25 28Q31 21 38 20L30 29L37 31L28 37L27 48L21 45Z',shadow)+
          path('M28 25Q33 16 44 17L38 20L35 25Z',boss?flax:bright)+
          draw('M43 15Q48 15 50 15L55 31L48 34Z',boss?flax:gold,2)+
          draw('M20 32L45 29L62 26L68 30Q59 34 50 34L33 36L32 47L23 45Z',boss?gold:deep,2.5)+
          line('M23 33L44 31L61 28',boss?flax:bright,1.7)+
          jewel(29,36,3.5,gold);
      }
      if(boss)helmet+=draw('M32 19L25 6L41 13L48 2L54 13L66 7L59 23L46 28Z','#ffca3d',2.5)+
        path('M30 11L42 16L48 6L53 16L62 11L56 19L47 22L37 18Z','#fff5a6')+jewel(47,18,4.6,'#e53d15');
      return face+helmet;
    }
    const scarf='<g>'+breeze(39,54,-6)+draw('M40 50C26 57 16 35 3 39L10 47L4 52C18 50 21 65 39 58Z',coat,2.3)+
      path('M31 55L10 43L16 49Z',bright)+'</g>';
    const body=draw('M28 66L38 68L38 84L20 84L21 79L28 76ZM48 68L59 68L61 77L68 80L67 84H50Z','#52372d')+
      draw('M31 50L53 50L62 56L60 62L66 75L51 79L43 72L33 79L18 75L25 61Z',healer?flax:coat)+
      path('M23 73L28 59L36 56L32 69L37 72L32 76Z',healer?'#c5c092':deep)+
      line('M23 72L32 74L37 70M53 74L60 72',healer?coat:boss?gold:bright,2.7)+
      path('M31 51L51 60L56 53L42 51Z',cloth)+
      draw('M32 51L45 58L54 50L58 53L42 65L28 54Z',healer?coat:cloth,2)+
      draw('M24 62Q43 65 60 61L61 67L25 69Z',deep,2.3)+
      draw('M39 63L48 62L50 68L40 69Z',gold,1.7)+
      draw('M31 54Q20 46 16 61L29 63Z',metal,2.5)+line('M19 58L28 60',boss?flax:bright,2);
    const arm=draw('M54 54L60 52L70 57L67 67L57 65Z',healer?flax:coat);
    const hand=oval(68,60,5.7,5.7,skin,ink,2.4);
    const backHand=oval(30,67,5.7,5.7,skin,ink,2.4);
    let unit=scarf+body+arm+head();
    if(kind===0){
      unit+=draw('M63 60L72 24L85 14L85 27L69 62Z','#bac5c0')+
        path('M67 54L74 25L83 18L77 30Z','#fffcdf')+rod('M60 51L77 56',3.6,gold)+hand+
        draw('M6 46L23 39L44 44L47 65Q43 77 27 84Q9 79 7 67Z',boss?gold:bronze)+
        draw('M10 49L23 44L40 48L42 64Q39 74 27 79Q14 74 12 66Z',coat,2.2)+
        path('M24 45L39 49L41 64L27 77Z',deep)+
        draw('M14 59L22 56L25 47L31 55L40 57L34 65L27 74L22 66Z',gold,2)+
        jewel(27,60,4.1,deep)+line('M9 47L23 41L39 45',flax,1.9);
    }
    if(kind===1){
      unit+=backHand+rod('M58 87L83 24',4.2)+
        draw('M78 28L78 18L93 3L89 25L82 30Z','#b8cdcf',2.8)+
        path('M80 20L90 9L82 26L79 27Z','#fff9dd')+
        draw('M79 26L87 30Q82 42 87 46L80 44L78 48L74 37Z',side?'#f6b236':'#d4532a',2.1)+
        rod('M76 36L82 26',3.8,gold)+hand;
    }
    if(kind===2){
      unit=rod('M11 26L23 65M5 31L23 62',2.1,wood)+
        draw('M7 15L15 23L15 34L9 28ZM2 24L10 30L14 40L6 35Z',flax,2)+unit+
        line('M68 20L48 58L65 90',ink,2.4)+
        rod('M68 20C69 32 86 32 80 54C89 69 65 78 65 90',4.8,gold)+
        rod('M47 59L87 54',2.2,flax)+
        draw('M85 49L98 53L86 60Z','#adbdb9',2.2)+
        oval(48,59,5,5,skin,ink,2.4)+oval(76,55,5.4,5.7,skin,ink,2.4);
    }
    if(kind===3){
      unit=group('translate(-4 0) scale(.85)',unit)+
        draw('M21 63Q3 51 4 75L10 72L7 81L25 72Z','#3d2b26')+
        draw('M26 61L33 64L28 78L20 87L14 86L16 82ZM58 61L67 64L76 84L70 87L62 79Z','#673e29')+
        draw('M64 39L53 37L56 43L44 45L49 49L40 53L50 56L44 62L63 61L74 41Z','#382d26')+
        draw('M18 63Q26 53 48 59L60 45L61 32L69 38L78 33L77 44L94 57L91 66L83 68L70 60L65 70L59 76L58 87L51 87L50 73L34 74L36 84L29 87L24 75Q17 73 18 63Z','#ba6d38')+
        path('M69 40L76 46L90 57L85 60ZM22 63Q29 57 46 62L34 65L25 64Z','#ffd78b')+
        draw('M21 57L41 56L44 67L33 74L23 69Z',coat,2.4)+line('M26 67L33 70L40 65',gold,2.3)+
        draw('M33 55L41 54L42 63L47 67L38 68Z','#472f24',2.1)+
        line('M71 48L78 46M81 53L76 63Q56 74 47 55',ink,2.6)+
        oval(75,50,2.5,2.8,ink)+line('M88 61L89 60M30 85L35 84M52 86L57 86',ink,3.2)+
        rod('M46 57L73 23',3.4)+draw('M66 27L70 17L95 7L79 26L69 30Z',boss?gold:'#dee4d4',2.8)+
        oval(51,51,5,5,skin,ink,2.4);
    }
    if(kind===4){
      unit+=rod('M65 84L76 17',4)+
        draw('M75 27Q60 25 60 12Q75 13 75 27ZM76 23Q78 6 95 8Q91 23 76 23Z','#719846',2.1)+
        draw('M72 22L80 23L79 28Q86 33 82 38C94 51 66 57 64 45Q63 40 69 36Q67 31 72 28Z','#f6b34c',2.4)+
        line('M69 36L81 38M75 39L74 47M70 42L79 43','#ac3e24',2.8)+
        hand+draw('M17 60L34 58L37 75L19 77Z',flax,2.3)+line('M26 63L27 72M22 68L31 67',coat,4.2);
    }
    if(kind===5){
      unit+=line('M67 40L38 67L83 80',ink,2.5)+
        rod('M19 76L86 47',8.5,wood)+
        line('M31 68L85 44',gold,3)+
        draw('M86 39L98 40L91 50L83 47Z','#cad4ce',2.7)+
        rod('M65 36Q76 41 75 56Q89 67 84 82',5.8,bronze)+
        line('M67 37L73 45M86 71L84 81',flax,2.1)+
        draw('M47 55L71 46L75 55L51 64Z',coat,2.3)+jewel(61,55,3.8,gold)+
        backHand+oval(62,64,5.7,5.7,skin,ink,2.4);
    }
    const content=svg(side?group(rev,ground+unit):ground+unit);
    manCache.set(key,content);
    return content;
  }
  root.Ink={land,man};
})(window);
