/* 背景动态壁纸：卡冈图雅黑洞（WebGL 光线偏折）
 * - 只画在一张全屏 canvas 上，不碰页面内容
 * - 无 WebGL / prefers-reduced-motion 时退回静态画面（画一帧或 CSS 兜底）
 */
(function () {
  'use strict';

  var canvas = document.getElementById('spacetime');
  if (!canvas) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var gl = null;
  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
      || canvas.getContext('experimental-webgl', { alpha: false, antialias: false });
  } catch (e) { gl = null; }
  if (!gl) { canvas.classList.add('spacetime--fallback'); return; }

  var VS = [
    'attribute vec2 aPos;',
    'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FS = `
precision highp float;
uniform vec2  uRes;
uniform vec2  uOffset;
uniform float uZoom;
uniform float uTime;

const float CAM    = 13.0;
const float CAM_Y  = 1.05;
const float FOCAL  = 1.45;
const float R_IN   = 2.05;
const float R_OUT  = 5.60;
const float DISK_T = 0.20;
const float GRAV   = 1.35;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 0.0)), hash3(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0.0, 0.0, 1.0)), hash3(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash3(i + vec3(0.0, 1.0, 1.0)), hash3(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}

vec3 starColor(vec3 d) {
  vec3 c = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    float sc = (k == 0) ? 46.0 : 92.0;
    vec3 p = d * sc;
    vec3 ip = floor(p);
    vec3 fp = fract(p) - 0.5;
    float h = hash3(ip + float(k) * 3.7);
    float on = smoothstep(0.978, 0.988, h);
    float dd = dot(fp, fp);
    float dotv = smoothstep(0.013, 0.0, dd);
    float b = (h - 0.978) / 0.022;
    vec3 tint = mix(vec3(0.72, 0.80, 1.0), vec3(1.0, 0.88, 0.70), fract(h * 17.0));
    c += on * dotv * tint * (0.35 + 0.65 * b) * ((k == 0) ? 1.0 : 0.6);
  }
  return c;
}

vec3 diskEmission(vec3 pos, float t, vec3 rd) {
  float r = length(pos.xz);
  if (r < R_IN || r > R_OUT) return vec3(0.0);
  float dens = exp(-abs(pos.y) / DISK_T);
  if (dens < 0.012) return vec3(0.0);

  float prof = smoothstep(R_IN, R_IN + 0.5, r) * (1.0 - smoothstep(R_OUT - 1.3, R_OUT, r));

  float ang = atan(pos.z, pos.x);
  float tw = ang - t * (1.5 / pow(r, 1.1));
  vec3 q = vec3(cos(tw), sin(tw), 0.0) * r + vec3(0.0, 0.0, r * 1.3);
  float n = noise3(q * 1.15) * 0.62 + noise3(q * 2.6 + 7.3) * 0.38;
  float streak = mix(0.35, 1.65, n);

  float f = clamp((r - R_IN) / (R_OUT - R_IN), 0.0, 1.0);
  vec3 hot  = vec3(1.00, 0.86, 0.60);
  vec3 mid  = vec3(1.00, 0.58, 0.24);
  vec3 cold = vec3(0.55, 0.20, 0.05);
  vec3 col = (f < 0.5) ? mix(hot, mid, f * 2.0) : mix(mid, cold, (f - 0.5) * 2.0);

  float bright = pow(1.0 / (1.0 + 0.85 * (r - R_IN)), 1.6) * prof * streak;

  vec3 vel = normalize(vec3(pos.z, 0.0, -pos.x));
  float dop = clamp(0.78 + 0.5 * dot(vel, -rd), 0.12, 1.8);
  float boost = pow(dop, 2.4);

  return col * dens * bright * boost;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  uv = uv * uZoom + uOffset;

  vec3 ro = vec3(0.0, CAM_Y, -CAM);
  vec3 rd = normalize(vec3(uv, FOCAL));
  vec3 pos = ro;
  vec3 col = vec3(0.0);
  bool absorbed = false;

  for (int i = 0; i < 96; i++) {
    float r = length(pos);
    if (r < 0.85) { absorbed = true; break; }
    if (r > 38.0) break;

    float dt = clamp(0.05 * r, 0.035, 0.5);
    vec3 acc = -pos * GRAV / (r * r * r);
    vec3 nd = normalize(rd + acc * dt);
    vec3 np = pos + (rd + nd) * 0.5 * dt;
    vec3 mid = (pos + np) * 0.5;
    rd = nd;
    pos = np;

    col += diskEmission(mid, uTime, rd) * dt * 2.1;
  }

  if (!absorbed && length(pos) > 12.0) col += starColor(rd);

  col = 1.0 - exp(-col * 0.95);
  col = pow(col, vec3(0.4545));
  gl_FragColor = vec4(col, 1.0);
}
`;

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      var msg = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(msg || 'shader compile failed');
    }
    return sh;
  }

  var prog;
  try {
    var vs = compile(gl.VERTEX_SHADER, VS);
    var fs = compile(gl.FRAGMENT_SHADER, FS);
    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link failed');
    gl.deleteShader(vs);
    gl.deleteShader(fs);
  } catch (err) {
    canvas.classList.add('spacetime--fallback');
    if (window.console) console.warn('[blackhole]', err && err.message);
    return;
  }

  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var uRes = gl.getUniformLocation(prog, 'uRes');
  var uOffset = gl.getUniformLocation(prog, 'uOffset');
  var uZoom = gl.getUniformLocation(prog, 'uZoom');
  var uTime = gl.getUniformLocation(prog, 'uTime');

  var W = 0, H = 0;

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var target = w < 720 ? 480 : 880;          // 内部渲染宽度上限（再放大由 CSS 拉伸）
    var scale = Math.min(dpr, target / w);
    var cw = Math.max(2, Math.round(w * scale));
    var ch = Math.max(2, Math.round(h * scale));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    W = cw; H = ch;
    gl.viewport(0, 0, cw, ch);

    var aspect = w / h;
    var wide = aspect >= 1.15;
    // 黑洞落在屏幕上的位置（uv 坐标：x 向右，y 向上）
    var hx = wide ? aspect * 0.68 : 0.0;
    var hy = wide ? 0.0 : -0.44;
    var zoom = wide ? 1.35 : 1.55;
    // 相机抬高后黑洞本体在视线里偏下：FOCAL / CAM * CAM_Y
    var uvHoleY = -(1.45 / 13.0) * 1.05;
    gl.uniform2f(uRes, cw, ch);
    gl.uniform2f(uOffset, -hx * zoom, uvHoleY - hy * zoom);
    gl.uniform1f(uZoom, zoom);
  }

  function draw(t) {
    gl.uniform1f(uTime, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { resize(); if (reduce) draw(0); }, 120);
  });
  resize();

  if (reduce) {
    draw(0);
    return;
  }

  var start = performance.now();
  var last = 0;
  var visible = !document.hidden;

  document.addEventListener('visibilitychange', function () {
    visible = !document.hidden;
    if (visible) requestAnimationFrame(loop);
  });

  function loop(now) {
    if (!visible) return;
    requestAnimationFrame(loop);
    if (now - last < 1000 / 34) return;
    last = now;
    draw((now - start) / 1000);
  }
  requestAnimationFrame(loop);
})();
