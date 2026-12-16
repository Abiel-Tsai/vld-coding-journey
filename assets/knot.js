(() => {
  const canvas = document.querySelector('#knot');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const {sin, cos, PI} = Math;
  const tau = 2 * PI;
  // Project a twisted bundle of strands around a trefoil. Paint far arcs first.
  canvas.width = canvas.height = 1400;
  ctx.translate(700, 700);
  ctx.rotate(-.32);
  ctx.scale(178, 178);
  const arcs = Array.from({length: 12}, (_, i) => i * tau / 12)
    .sort((a,b) => sin(3*a+PI/4) - sin(3*b+PI/4));
  for (const start of arcs) {
    for (let i=0; i<84; i++) {
      const u = i/83 - .5;
      ctx.beginPath();
      let x0,y0,x1,y1;
      for (let j=0; j<=60; j++) {
        const t = start + j*tau/720;
        const width = u * 1.48;
        const r = 2 + width*cos(3*t+.6);
        const a = t + width*.24*sin(3*t+.6);
        x1 = sin(a)+r*sin(2*a);
        y1 = cos(a)-r*cos(2*a);
        if (j===0) { x0=x1; y0=y1; }
        ctx.lineTo(x1,y1);
      }
      const color = ctx.createLinearGradient(x0,y0,x1,y1);
      for (const stop of [0,.5,1]) {
        const t = start + stop*tau/12;
        const shine = Math.pow(cos(3.9*u - t*1.5), 8);
        const light = 55 + 13*sin(3*t) + 25*shine;
        color.addColorStop(stop, `hsla(${217+34*sin(t+2*u)-19*u},98%,${light}%,${.52+.42*shine})`);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = (i%12===0 ? 2.6 : 1.55)/178;
      ctx.stroke();
    }
  }
  let x=0, y=0, frame=0;
  function paint() {
    frame=0;
    const progress = Math.min(1, Math.max(0, scrollY/innerHeight));
    canvas.style.transform = reduce.matches ? '' :
      'rotateX('+(-y*18)+'deg) rotateY('+(x*26)+'deg) rotate('+(progress*48+x*10)+'deg) scale('+(1-progress*.16)+')';
  }
  function schedule(){ if (!frame) frame=requestAnimationFrame(paint); }
  window.addEventListener('pointermove', e => {
    if(e.pointerType!=='mouse' || reduce.matches) return;
    x=e.clientX/innerWidth-.5;
    y=e.clientY/innerHeight-.5;
    schedule();
  });
  window.addEventListener('scroll',schedule,{passive:true});
  reduce.addEventListener('change',schedule);
})();
