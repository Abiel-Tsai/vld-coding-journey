(() => {
  let canvas = document.getElementById('knot');
  if (!canvas) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const moving = () => !reduced.matches && root.dataset.motion !== 'off';
  const light = () => Number(root.dataset.theme === 'light');

  // One continuous ribbon, parameterized by distance around the knot and across it.
  // A single mesh draw lets the GPU bend the surface and resolve its intersections.
  const vertex = `#version 300 es
    uniform float clock, scroll;
    uniform vec2 tilt;
    in vec2 param;
    out vec3 surface;
    mat2 turn(float a) {
      return mat2(cos(a),sin(a),-sin(a),cos(a));
    }
    void main() {
      float t = param.x, s = param.y;
      float twist = 3.*t + .55 + .75*sin(clock*.54) + .29*s;
      float r = 2. + s*.72*cos(twist) + .06*sin(4.*t-clock*.6);
      float a = t + s*.155*sin(twist);
      vec3 p = vec3(sin(a)+r*sin(2.*a), -cos(a)+r*cos(2.*a),
                    .94*sin(3.*a) + .52*s*sin(twist));
      p.yz = turn(.15*sin(clock*.39)-tilt.y*.23)*p.yz;
      p.xz = turn(.15*sin(clock*.45)+tilt.x*.31)*p.xz;
      p.xy = turn(.34+.13*sin(clock*.32)-clock*.06-scroll*.83)*p.xy;
      surface = vec3(t,s,p.z);
      gl_Position = vec4(p.xy*(.248-.023*scroll), -p.z*.25, 1.);
    }`;
  const fragment = `#version 300 es
    precision highp float;
    in vec3 surface;
    uniform float clock, day;
    out vec4 pixel;
    void main() {
      float t = surface.x, s = surface.y, z = surface.z;
      // Filter the weave as the band turns edge-on to avoid flickering moiré.
      float wire = 23.*s + .7*sin(s*3.);
      float density = fwidth(wire);
      float d = abs(fract(wire+.5)-.5);
      float fiber = 1.-smoothstep(.05,.16+density*.4,d);
      fiber = mix(fiber,.3,smoothstep(.26,.72,density));
      float depth = smoothstep(-1.45,1.3,z);
      float hue = sin(t*2.+s*.9-clock*.34);
      vec3 blue = vec3(.14,.36,1.);
      vec3 color = mix(blue,vec3(.12,.97,1.),max(hue,0.));
      color = mix(color,vec3(.72,.49,1.),max(-hue,0.));
      float wave = t*3.-clock*1.13+s*1.8;
      float shine = pow(.5+.5*cos(wave),8.);
      float edge = pow(abs(s),15.);
      float light = (.32+.68*depth)*(.31+.98*fiber+.65*edge);
      vec3 ink = color*light + (.5+.5*depth)*shine*(.21+.66*fiber);
      ink += color*.33*pow(.5+.5*cos(2.*wave+.75*s),20.);
      vec3 paper = mix(vec3(.71,.81,1.),color*.66,.52+.46*fiber);
      paper = mix(paper,vec3(.94,.98,1.),.48*shine+.18*depth);
      pixel = vec4(mix(ink,paper,day),1.);
    }`;

  function sculpture(gl) {
    const program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(kind);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      gl.attachShader(program,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const params = [], indices = [], steps = 360, bands = 12;
    for (let i=0; i<=steps; i++) {
      for (let j=0; j<=bands; j++) {
        params.push(i*2*Math.PI/steps, 2*j/bands-1);
        if (i && j) {
          const k=i*(bands+1)+j, prev=k-bands-1;
          indices.push(prev-1,prev,k,k,k-1,prev-1);
        }
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(params),gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program,'param');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    gl.enable(gl.DEPTH_TEST);
    const [clock,tilt,scroll,day] = ['clock','tilt','scroll','day'].map(key => gl.getUniformLocation(program,key));
    return (time,x,y,progress,theme) => {
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(clock,time);
      gl.uniform2f(tilt,x,y);
      gl.uniform1f(scroll,progress);
      gl.uniform1f(day,theme);
      gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
    };
  }

  // With acceleration disabled, draw the same projected curve just once per size.
  function lineDrawing() {
    const ctx = canvas.getContext('2d');
    const {sin,cos,PI} = Math;
    let size;
    return (time,x,y,progress,theme) => {
      if (size !== canvas.width) {
        size = canvas.width;
        ctx.translate(size/2,size/2);
        ctx.scale(size/8,size/8);
        ctx.rotate(-.34);
        const colors = ctx.createLinearGradient(-3,-2,3,2);
        colors.addColorStop(0,'#b788ff');
        colors.addColorStop(.5,'#398aff');
        colors.addColorStop(1,'#1cded8');
        ctx.strokeStyle = colors;
        ctx.lineWidth = .012;
        for (let i=0; i<=64; i++) {
          const s = i/32-1;
          ctx.beginPath();
          for (let j=0; j<=540; j++) {
            const t = j*PI/270, twist = 3*t+.55+.29*s;
            const a = t+s*.155*sin(twist), r = 2+s*.72*cos(twist);
            ctx.lineTo(sin(a)+r*sin(2*a),cos(a)-r*cos(2*a));
          }
          ctx.stroke();
        }
      }
      canvas.style.transform = `rotate(${time*.06+progress*.83+x*.16}rad) scaleY(${1-y*.05})`;
      canvas.style.filter = `brightness(${1-theme*.27})`;
    };
  }

  let gl = canvas.getContext('webgl2',{antialias:true,powerPreference:'low-power'});
  let draw = gl && sculpture(gl);
  if (!draw) {
    // Failed shader setup still locks this element to a WebGL context.
    if (gl) {
      const replacement = canvas.cloneNode(false);
      canvas.replaceWith(replacement);
      canvas = replacement;
      gl = null;
    }
    draw = lineDrawing();
  }
  let visible = true, frame = 0, last = 0, time = 0, theme = light();
  let mouseX = 0, mouseY = 0, x = 0, y = 0, progress = 0;
  function tick(now) {
    const dt = last ? Math.min(.05,(now-last)/1000) : 0;
    last = now;
    const ease = 1-Math.exp(-7*dt);
    x += (mouseX-x)*ease;
    y += (mouseY-y)*ease;
    progress += (Math.min(1,Math.max(0,scrollY/innerHeight))-progress)*ease;
    theme += (light()-theme)*ease;
    time += dt;
    draw(time,x,y,progress,theme);
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    if (!draw || !visible || document.hidden || gl?.isContextLost()) return;
    if (!moving()) {
      theme = light();
      draw(time,x,y,progress,theme);
    } else frame = requestAnimationFrame(tick);
  }
  function resize() {
    const size = Math.min(1200,Math.ceil(canvas.clientWidth*Math.max(1.5,devicePixelRatio)));
    if (size && size !== canvas.width) canvas.width = canvas.height = size;
    refresh();
  }
  window.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse') return;
    mouseX = event.clientX/innerWidth*2-1;
    mouseY = event.clientY/innerHeight*2-1;
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-theme']});
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('motionchange',refresh);
  reduced.addEventListener('change',refresh);
  canvas.addEventListener('webglcontextlost',event => { event.preventDefault(); refresh(); });
  canvas.addEventListener('webglcontextrestored',() => {
    draw = sculpture(gl);
    if (draw) refresh();
  });
  resize();
})();
