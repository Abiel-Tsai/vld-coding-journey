// Render both skies once, with identical terrain for the crossfade.
const dusk = document.getElementById('landscape');
const day = dusk.cloneNode(false);
day.id = 'daylight';
dusk.after(day);
drawValley(dusk, false);
drawValley(day, true);
function drawValley(canvas, daylight) {
  const c = canvas.getContext('2d');
  const palette = daylight ? {
    '#846eb2':'#97b6d8','#514f99':'#648fbe','#353e81':'#417aa0',
    '#887bc3':'#85cced','#20295a':'#285877','#0d142d':'#16334d',
    '#090f22':'#102a44','#ffc7ad88':'#ffffff99','#ffbabc50':'#ffffff88',
    '#ffd39d':'#fffad9'
  } : {};
  let seed = 89;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  function box(x,y,w,h,color) {
    c.fillStyle = palette[color] || color;
    c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h));
  }
  const sky = c.createLinearGradient(0,0,0,132);
  const colors = daylight ? ['#528ed7','#75b6ef','#a7dbff','#ffe8c0','#fff3db'] : ['#101732','#283676','#776dc6','#ed92a2','#ffbf86'];
  colors.forEach((color,i)=>sky.addColorStop(i/4,color));
  box(0,0,480,180,sky);
  for(let i=0;i<210;i++){
    const x=rand()*480,y=rand()*80;
    if(daylight) continue;
    box(x,y,1,1,'#ffffff88');
    if(i%17===0){box(x-1,y,3,1,'#fff8de');box(x,y-1,1,3,'#fff8de');}
  }
  for(let y=-20;y<=20;y++){
    const w=Math.round(Math.sqrt(400-y*y));
    box(332-w,(daylight?52:79)+y,w*2,1,y<6?'#fff1c7':'#ffdb9b');
  }
  for(let i=0;i<36;i++){
    const x=rand()*480,y=48+rand()*58;
    for(let j=0;j<5;j++)box(x+rand()*24,y+rand()*4,rand()*33,1,y>80?'#ffc7ad88':'#ffbabc50');
  }
  function pine(x,y,h,color){
    box(x,y-h,1,h,color);
    for(let j=2;j<h*.92;j++){
      const w=Math.floor((j/h)*h*.2*(.5+rand()*.5));
      box(x-w,y-h+j,w*2+1,1,color);
    }
  }
  function ridge(points,color,trees=0){
    let noise=0;
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[d,e]=points[i];
      for(let x=a;x<d;x++){
        noise=noise*.84+rand()*2-1;
        const y=b+(e-b)*(x-a)/(d-a)+noise;
        box(x,y,1,181-y,color);
        if(trees && rand()<.34)pine(x,y+2,trees*(.3+rand()),color);
      }
    }
  }
  ridge([[0,100],[200,94],[231,76],[272,102],[302,86],[324,104],[353,92],[400,61],[480,105]],'#846eb2');
  ridge([[0,100],[190,115],[245,86],[266,106],[280,100],[320,121],[377,87],[409,100],[480,70]],'#514f99');
  ridge([[0,111],[210,99],[282,127],[312,133],[395,107],[480,90]],'#353e81',7);
  box(0,132,480,48,'#887bc3');
  for(let i=0;i<300;i++)box(190+rand()*280,132+rand()*45,rand()*15,1,i%2?'#ffc0ab66':'#414b9a88');
  for(let i=0;i<50;i++)box(326-rand()*18,132+rand()*24,rand()*26,1,'#ffd39d');
  ridge([[0,90],[200,120],[262,146],[320,166],[379,136],[480,111]],'#20295a',12);
  const ink='#0d142d';
  ridge([[0,130],[215,147],[300,179],[352,157],[380,140],[425,138],[480,116]],ink,6);
  for(const [x,y,h] of [[355,158,24],[368,150,38],[377,146,23],[426,142,40],[438,142,61],[450,142,46],[468,142,83],[478,143,56],[232,162,30],[248,164,19]])pine(x,y,h,ink);
  // Fire lookout, with cross-braces and a lit cabin.
  for(let i=0;i<45;i++){
    for(const sign of [-1,1]){
      box(398+sign*(7+i*.13),100+i,2,1,ink);
      box(399+sign*((i%19)-9),102+i,1.6,1,ink);
    }
  }
  box(383,99,33,3,ink);box(388,86,23,13,ink);
  box(390,88,18,7,'#ffae69');box(390,88,9,7,'#ffe59a');
  for(let x=393;x<410;x+=5)box(x,87,1,9,ink);
  for(let i=0;i<8;i++)box(397-i*1.8,78+i,5+i*3.6,1,ink);
  box(402,65,1,18,ink);box(401,65,3,2,'#ff997e');
  box(383,95,33,1,ink);
  for(let x=383;x<417;x+=4)box(x,95,1,5,ink);
  for(let i=0;i<13;i++)box(406-i*2,104+i*3,4,1,ink);
  ridge([[0,148],[250,168],[303,182],[414,150],[480,138]],'#090f22',7);
}
