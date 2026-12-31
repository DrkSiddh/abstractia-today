/* Plane engine: lays art on every screen in a picture, each on its own plane. */
const Planes = (() => {
  const VS = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec3 q; uniform vec2 size; out vec3 vq; out vec2 vs;
void main(){ vq=q; vs=p/size; vec2 c=vs*2.-1.; gl_Position=vec4(c.x,-c.y,0,1); }`;
  const FS = `#version 300 es
precision highp float; in vec3 vq; in vec2 vs; out vec4 o;
uniform sampler2D plate, mask, a0, a1, type; uniform int pass; uniform float mixv, time, night, shade, gain, flow, hasType, day;
uniform vec4 crop;
vec3 art(vec2 u, float lod){
  vec2 w = u + flow*vec2(sin(u.y*7.+time*.45)+.5*sin(u.y*13.-time*.3), cos(u.x*6.+time*.35)+.5*sin(u.x*11.+time*.25))*.018;
  vec3 a = textureLod(a0,w,lod).rgb, b = textureLod(a1,w,lod).rgb;
  return mix(a,b,mixv);
}
void main(){
  vec4 m = texture(mask,vs); vec3 pl = texture(plate,vs).rgb;
  float lum = dot(pl,vec3(.3,.59,.11));
  if(pass==0){
    vec3 n = pl*pl*vec3(.20,.21,.36)+pl*vec3(.05,.06,.12);
    vec3 c = mix(pl,n,night*day);
    vec3 g = art(vec2(vs.x*.9+.05,.35+.4*fract(vs.y)),6.5);
    float k = day>.5 ? night*.62*(.25+lum) : 1.05;
    o = vec4(c + g*m.g*k,1.); return;
  }
  vec2 uv = vq.xy/vq.z; vec2 tuv = crop.xy+uv*crop.zw;
  float lod = clamp(log2(max(length(dFdx(tuv)),length(dFdy(tuv)))*float(textureSize(a0,0).x)),0.,6.);
  vec3 c = art(tuv,lod);
  float s = mix(1.,lum*gain,shade);
  c *= mix(1.,s, day>.5 ? 1. : 0.);
  if(day<.5) c*=.96; else c*= mix(1., shade>.5 ? 1.02 : 1.05, night);
  if(hasType>.5){ vec4 t=texture(type,uv); c = mix(c*.38,vec3(1.),t.a); }
  o = vec4(c, m.r);
}`;
  let gl, cv, pr, U = {}, ok = false; const tex = {}, scenes = {};
  function init() {
    cv = document.createElement('canvas'); gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
    if (!gl) return false;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    'size plate mask a0 a1 type pass mixv time night shade gain flow hasType day crop'.split(' ').forEach(n => U[n] = gl.getUniformLocation(pr, n));
    ['plate', 'mask', 'a0', 'a1', 'type'].forEach((n, i) => gl.uniform1i(U[n], i));
    gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
    return ok = true;
  }
  function upload(key, src, wrap) {
    let t = tex[key]; const fresh = !t; if (fresh) t = tex[key] = gl.createTexture();
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    if (wrap) gl.generateMipmap(gl.TEXTURE_2D);
    const W = wrap ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, W); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, W);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, wrap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  function addScene(name, d, plate, mask) {
    upload(name, plate); upload(name + '_m', mask);
    const full = { v: [[0, 0, 0, 0, 1], [d.w, 0, 1, 0, 1], [d.w, d.h, 1, 1, 1], [0, d.h, 0, 1, 1]], i: [0, 1, 2, 0, 2, 3], a: 1 };
    const pack = (me, n) => {
      const f = new Float32Array(me.i.length * 5);
      me.i.forEach((k, j) => { const v = me.v[k]; f.set([v[0], v[1], v[2] * v[4], v[3] * v[4], v[4]], j * 5); });
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, f, gl.STATIC_DRAW);
      const a = me.a, z = a > 4 || a < .22 ? 2.4 : a > 2.2 ? 1.5 : 1;
      let cw = a >= 1 ? z : z * a, ch = a >= 1 ? z / a : z;
      const o = n < 0 ? 0 : [0, .23, .41, .12, .33, .55, .07, .47][n % 8];
      return { b, n: me.i.length, crop: [o, a >= 1 ? (1 - Math.min(ch, 1)) / 2 : 0, cw, ch], s: me.s || 0, g: me.g || 1, t: me.t || 0, k: me.k === undefined ? Math.max(n, 0) % 2 : me.k };
    };
    scenes[name] = { w: d.w, h: d.h, day: d.day ? 1 : 0, full: pack(full, -1), m: d.m.map(pack), pw: plate.width || d.w, ph: plate.height || d.h };
  }
  /* art: [{a,b,mix,flow}, ...] slots of texture keys */
  function render(name, art, time, night, w, h) {
    const s = scenes[name]; if (!ok || !s) return null;
    w = Math.round(w); h = Math.round(h); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h); gl.useProgram(pr);
    const bind = (u, k) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, tex[k]); };
    bind(0, name); bind(1, name + '_m');
    gl.uniform2f(U.size, s.w, s.h); gl.uniform1f(U.time, time); gl.uniform1f(U.night, night); gl.uniform1f(U.day, s.day);
    const draw = (me, pass) => {
      const x = art[me.k % art.length]; bind(2, x.a); bind(3, x.b || x.a);
      gl.uniform1f(U.mixv, x.mix || 0); gl.uniform1f(U.flow, x.flow === undefined ? 1 : x.flow);
      gl.uniform1i(U.pass, pass); gl.uniform4fv(U.crop, me.crop); gl.uniform1f(U.shade, me.s); gl.uniform1f(U.gain, me.g);
      const ty = me.t && tex['type' + me.t]; gl.uniform1f(U.hasType, ty ? 1 : 0); bind(4, ty ? 'type' + me.t : name);
      gl.bindBuffer(gl.ARRAY_BUFFER, me.b); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 20, 8);
      gl.drawArrays(gl.TRIANGLES, 0, me.n);
    };
    gl.disable(gl.BLEND); draw(s.full, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); s.m.forEach(me => draw(me, 1));
    return cv;
  }
  return { init, upload, addScene, render, scenes, tex, get ok() { return ok; } };
})();
