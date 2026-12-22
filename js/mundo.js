/* Cena da abertura: guias e papéis soltos que se organizam no coração da marca.
   WebGL puro, sem bibliotecas. Uso: const m = criarMundo(canvas); m.set({fly, gather}) */
const AME = {
  pink: 'M272 183.6C262 150 234 103.2 186 103.2C142 103.2 115.7 130 115.7 168C115.7 240 180 292 267.8 330.7C232 296 179 240 179 189C179 160 193 146.4 214 146.4C238 146.4 259 163 272 183.6Z',
  pinkIn: 'M228 148C200 128 156 132 156 175C156 240 215 290 267.8 330.7C232 296 179 240 179 189C179 160 193 146.4 214 146.4Q221 146.4 228 148Z',
  blue: 'M275 320.4C330 274 393 222 393 153.6C393 110 366 80.4 327 80.4C292 80.4 260.7 106 260.7 125C260.7 131 264 134 270 133.8C279 133.4 284 128.5 300 128.5C324 128.5 335 155 335 186C335 232 304 284 275 320.4Z',
  blueIn: 'M282 130.6C295 118 308 115.5 320 115.5C345 115.5 355 140 355 168C355 220 312 275 275 320.4C304 284 335 232 335 186C335 155 324 128.5 300 128.5Q290 128.5 282 130.6Z',
  ecg: [[215.4,230],[219.3,211.4],[225.4,251.8],[232.5,187.5],[242.5,265],[248.6,227.1],[256.4,227.1],[260,214.3],[263.2,230.7],[269.6,230.7],[275.4,216.8],[277.5,227.1],[281.4,227.1],[283.9,230.7]],
  cx: 254, cy: 205, unit: 125,          // centro e escala usados para levar o desenho à cena
};

function criarMundo(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false });
  if (!gl) return null;
  const HH = 2, CAM = 6;                // meia altura visível em z=0 e distância da câmera

  // cada papel tem um lugar marcado dentro das pétalas
  const probe = document.createElement('canvas').getContext('2d'), P = k => new Path2D(AME[k]);
  const pink = P('pink'), blue = P('blue'), pinkIn = P('pinkIn'), blueIn = P('blueIn'), data = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const SX = 4.7, SY = 6;
  for (let y = 80; y < 332; y += SY) for (let x = 114; x < 395; x += SX) {
    const a = probe.isPointInPath(pink, x, y), b = !a && probe.isPointInPath(blue, x, y);
    if (!a && !b) continue;
    const inner = probe.isPointInPath(a ? pinkIn : blueIn, x, y);
    data.push((x - AME.cx) / AME.unit, (AME.cy - y) / AME.unit, inner ? 1 : 0, b ? 1 : 0, rnd(), rnd(), rnd(), rnd());
  }
  const N = data.length / 8;

  const vs = `#version 300 es
  layout(location=0) in vec2 q; layout(location=1) in vec4 home; layout(location=2) in vec4 r;
  uniform float t,fly,gather,asp,beat; uniform vec3 heart;
  out vec2 uv; out vec4 tint; out float lit; out float fog;
  mat3 rot(vec3 a){vec3 c=cos(a),s=sin(a);return mat3(c.y*c.z,c.y*s.z,-s.y,s.x*s.y*c.z-c.x*s.z,s.x*s.y*s.z+c.x*c.z,s.x*c.y,c.x*s.y*c.z+s.x*s.z,c.x*s.y*s.z-s.x*c.z,c.x*c.y);}
  void main(){
    float g=smoothstep(0.,1.,clamp(gather*1.7-r.x*.7,0.,1.));
    float zz=mod(r.z*10.+fly*7.+t*.16,10.);
    vec3 loose=vec3((r.x*2.-1.)*asp*${HH}.*1.55,(fract(r.y+t*.008*(.4+r.w))*2.-1.)*${HH}.*1.6,zz-5.6);
    vec3 set=vec3(home.xy*heart.z*(1.+beat*.035)*.985+heart.xy,home.z*-.1+(r.w-.5)*.09+beat*.05);
    vec3 pos=mix(loose,set,g);
    pos.xy+=vec2(sin(g*3.1416)*(r.w-.5)*1.4,sin(g*3.1416)*(r.y-.5)*1.4);
    vec3 spin=vec3(r.y*6.28+t*(.12+r.x*.3),r.w*6.28+t*(.1+r.z*.32),(r.x-.5)*2.4+t*.05)*(1.-g);
    spin.z+=g*(atan(home.y-.05,home.x)+(r.y-.5)*.5); spin.xy+=g*vec2(r.x-.5,r.z-.5)*.5;
    mat3 m=rot(spin);
    float edge=smoothstep(0.,1.6,zz)*(1.-smoothstep(8.8,10.,zz));
    float size=mix((.15+r.w*.12)*edge,heart.z*.036,g);
    vec3 p=m*vec3(q.x*.76*size,q.y*size,0.)+pos;
    vec3 n=m*vec3(0.,0.,1.);
    lit=mix(.62+.38*abs(dot(n,normalize(vec3(.35,.5,.8)))),1.,g);
    fog=mix(smoothstep(-5.6,1.5,pos.z),1.,g);
    tint=vec4(home.w,home.z,g,r.w); uv=q;
    float w=${CAM}.-p.z;
    gl_Position=vec4(p.x/(${HH}.*asp)*${CAM}.,p.y/${HH}.*${CAM}.,-(p.z/7.)*w,w);
  }`;
  const fs = `#version 300 es
  precision highp float; in vec2 uv; in vec4 tint; in float lit; in float fog; uniform vec3 bg; uniform float beat; out vec4 o;
  float bar(vec2 p,vec2 a,vec2 b){vec2 f=fwidth(p);vec2 e=smoothstep(a-f,a+f,p)*(1.-smoothstep(b-f,b+f,p));return e.x*e.y;}
  void main(){
    vec2 p=uv; vec2 c=abs(p)-vec2(1.-.16,1.-.12); vec2 k=max(c,0.)/vec2(.16,.12); if(length(k)>1.) discard;
    vec3 mark=mix(vec3(.898,.004,.478),vec3(0.,.682,.937),tint.x);
    vec3 paper=mix(vec3(1.),mark,step(.8,tint.w));
    float solid=step(.8,tint.w);
    vec3 ink=mix(vec3(.75,.86,.91),vec3(1.),solid*.6);
    vec3 col=paper;
    col=mix(col,mix(mark,vec3(1.),solid),bar(p,vec2(-.7,.56),vec2(.05,.74)));
    for(int i=0;i<4;i++){float y=.26-float(i)*.24;col=mix(col,ink,bar(p,vec2(-.7,y-.045),vec2(i==3?.1:.7-.16*float(i%2),y+.045)));}
    vec3 logo=mix(mix(vec3(1.,.14,.48),vec3(.70,0.,.40),tint.y),mix(vec3(.10,.71,.98),vec3(0.,.47,.67),tint.y),tint.x);
    logo*=.84+.26*tint.w; logo+=beat*.07;
    float marks=bar(p,vec2(-.7,.5),vec2(.0,.72)); for(int i=0;i<3;i++){float y=.2-float(i)*.32;marks=max(marks,bar(p,vec2(-.7,y-.06),vec2(.7-.3*float(i%2),y+.06)));}
    logo=mix(logo,vec3(1.),marks*.42);
    col=mix(col*lit,logo,smoothstep(.45,1.,tint.z));
    o=vec4(mix(bg,col,fog),1.);
  }`;
  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  const buf = (arr, loc, size, stride, off, div) => { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, off); gl.vertexAttribDivisor(loc, div); };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW); buf(0, 0, 2, 0, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW); buf(0, 1, 4, 32, 0, 1); buf(0, 2, 4, 32, 16, 1);
  gl.enable(gl.DEPTH_TEST);
  const U = n => gl.getUniformLocation(prog, n), u = { t: U('t'), fly: U('fly'), gather: U('gather'), asp: U('asp'), beat: U('beat'), heart: U('heart'), bg: U('bg') };

  let W = 1, H = 1, heart = [0, 0, 1], goal = { fly: 0, gather: 0 }, now = { fly: 0, gather: 0 }, raf = 0, lost = false;
  const bump = (x, c, w) => Math.exp(-((x - c) ** 2) / w);
  function draw(ms) {
    const t = ms / 1000, ph = (t % 1.25) / 1.25;
    for (const k in goal) now[k] += (goal[k] - now[k]) * .14;
    gl.uniform1f(u.t, t); gl.uniform1f(u.fly, now.fly); gl.uniform1f(u.gather, now.gather);
    gl.uniform1f(u.beat, bump(ph, .16, .003) + .55 * bump(ph, .36, .004));
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, N);
  }
  const loop = ms => { draw(ms); raf = requestAnimationFrame(loop); };
  canvas.addEventListener('webglcontextlost', () => { lost = true; cancelAnimationFrame(raf); raf = 0; canvas.style.visibility = 'hidden'; });
  return {
    resize(w, h) {
      if (lost) return; W = w; H = h; const d = Math.min(devicePixelRatio || 1, 1.75), asp = w / h;
      canvas.width = w * d; canvas.height = h * d; gl.viewport(0, 0, canvas.width, canvas.height);
      heart = asp > 1 ? [asp * HH * .5, .1, Math.min(1.42, asp * HH * .4)] : [0, .5, Math.min(1.1, asp * HH * .78)];
      gl.uniform1f(u.asp, asp); gl.uniform3fv(u.heart, heart); gl.uniform3f(u.bg, .024, .125, .188); gl.clearColor(.024, .125, .188, 1);
    },
    // ponto do desenho original -> pixel da tela, com o coração já montado
    toScreen: (x, y) => { const k = H / 2 / HH; return [W / 2 + ((x - AME.cx) / AME.unit * heart[2] + heart[0]) * k, H / 2 - ((AME.cy - y) / AME.unit * heart[2] + heart[1]) * k]; },
    set(s) { Object.assign(goal, s); },
    run(on) { if (lost) return; if (on && !raf) raf = requestAnimationFrame(loop); else if (!on) { cancelAnimationFrame(raf); raf = 0; } },
    still() { if (!lost) draw(4000); },
  };
}
