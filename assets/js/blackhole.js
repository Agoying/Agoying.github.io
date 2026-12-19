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
uniform float uStretch;
uniform float uTime;

const float CAM     = 14.0;
const float CAM_Y   = 1.55;
const float FOCAL   = 1.50;
const float R_IN    = 2.00;
const float R_OUT   = 7.40;
const float R_SINK  = 1.05;
const float DISK_T  = 0.075;
const float GRAV    = 1.30;
const float TILT    = 0.2967;   // 画面内整体倾斜 17°（逆时针，吸积盘左低右高）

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
    float sc = (k == 0) ? 46.0 : 96.0;
    vec3 p = d * sc;
    vec3 ip = floor(p);
    vec3 fp = fract(p) - 0.5;
    float h = hash3(ip + float(k) * 3.7);
    float on = smoothstep(0.979, 0.989, h);
    float dd = dot(fp, fp);
    float dotv = smoothstep(0.011, 0.0, dd);
    float b = (h - 0.979) / 0.021;
    vec3 tint = mix(vec3(0.74, 0.82, 1.0), vec3(1.0, 0.88, 0.70), fract(h * 17.0));
    c += on * dotv * tint * (0.30 + 0.70 * b) * ((k == 0) ? 1.0 : 0.6);
  }
  return c;
}

vec3 diskColor(float b) {
  vec3 amber = vec3(0.88, 0.36, 0.06);
  vec3 gold  = vec3(1.00, 0.66, 0.24);
  vec3 white = vec3(1.00, 0.94, 0.80);
  vec3 c = mix(amber, gold, smoothstep(0.05, 0.50, b));
  return mix(c, white, smoothstep(0.68, 1.60, b));
}

vec3 diskEmission(vec3 pos, float t, vec3 rd) {
  float r = length(pos.xz);
  if (r < R_IN || r > R_OUT) return vec3(0.0);

  float thick = DISK_T * (0.55 + 0.11 * r);
  float dens = exp(-abs(pos.y) / thick);
  if (dens < 0.02) return vec3(0.0);

  float prof = smoothstep(R_IN, R_IN + 0.22, r) * pow(R_IN / r, 1.35);
  prof *= 1.0 - smoothstep(R_OUT - 2.8, R_OUT, r);

  float ang = atan(pos.z, pos.x);
  // 环面整体绕暗影旋转（内圈快、外圈慢），角速度比之前快，转起来像土星的环
  float a = ang - t * (3.6 / pow(r, 1.30));
  float ca = cos(a), sa = sin(a);

  // 丝状纹理：沿半径方向高频、沿角度方向低频 → 一圈圈细亮带
  float n1 = noise3(vec3(ca * 1.05, sa * 1.05, r * 6.5));
  float n2 = noise3(vec3(ca * 2.30 + 3.1, sa * 2.30, r * 15.0 + 7.7));
  float n3 = noise3(vec3(ca * 3.60 + 1.3, sa * 3.60, r * 29.0 + 2.9));
  // 沿环飞的小团块：角向频率高，转的时候能明显看见亮斑绕圈走
  float n4 = noise3(vec3(ca * 5.20 + 1.7, sa * 5.20, r * 2.1 + 4.4));
  float clump = smoothstep(0.40, 0.78, n4);
  float n = n1 * 0.46 + n2 * 0.28 + n3 * 0.16 + n4 * 0.10;
  float streak = smoothstep(0.24, 0.72, n);

  float b = prof * (0.14 + 2.35 * streak) * (0.78 + 0.55 * clump);

  vec3 vel = normalize(vec3(pos.z, 0.0, -pos.x));
  float dop = clamp(0.80 + 0.46 * dot(vel, -rd), 0.20, 1.70);
  b *= pow(dop, 2.6);

  return diskColor(b) * dens * b;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec2 v = uv * uZoom + uOffset;
  v.x /= uStretch;
  // 绕黑洞中心把整个画面转 TILT：吸积盘在屏幕上左低右高
  float ct = cos(TILT), st = sin(TILT);
  v = vec2(v.x * ct + v.y * st, -v.x * st + v.y * ct);

  vec3 ro = vec3(0.0, CAM_Y, -CAM);
  vec3 rd = normalize(vec3(v, FOCAL));
  vec3 pos = ro;
  vec3 col = vec3(0.0);
  bool absorbed = false;
  float minR = 1e3;

  for (int i = 0; i < 110; i++) {
    float r = length(pos);
    if (r < R_SINK) { absorbed = true; break; }
    if (r > 44.0) break;
    minR = min(minR, r);

    float dt = clamp(0.036 * r, 0.022, 0.42);
    vec3 acc = -pos * GRAV / (r * r * r);
    vec3 nd = normalize(rd + acc * dt);
    vec3 np = pos + (rd + nd) * 0.5 * dt;
    vec3 mid = (pos + np) * 0.5;
    rd = nd;
    pos = np;

    col += diskEmission(mid, uTime, rd) * dt * 4.2;
  }

  if (!absorbed && length(pos) > 14.0) col += starColor(rd) * 0.55;

  // 光子环：贴着阴影边缘掠过的光线补一点点亮边
  col += vec3(1.0, 0.76, 0.42) * exp(-pow((minR - 1.55) / 0.13, 2.0)) * 0.09;

  col = 1.0 - exp(-col * 1.55);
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
  var uStretch = gl.getUniformLocation(prog, 'uStretch');
  var uTime = gl.getUniformLocation(prog, 'uTime');

  function resize() {
    var w = window.innerWidth, h = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var target = w < 720 ? 480 : 1000;          // 内部渲染宽度上限（再放大由 CSS 拉伸）
    var scale = Math.min(dpr, target / w);
    var cw = Math.max(2, Math.round(w * scale));
    var ch = Math.max(2, Math.round(h * scale));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    gl.viewport(0, 0, cw, ch);

    var aspect = w / h;
    var wide = aspect >= 1.15;
    // 黑洞落在屏幕上的位置（屏幕 uv：x 向右、y 向上；Hx 为 -aspect..aspect）
    var Hx = wide ? (2.0 * 0.68 - 1.0) * aspect : 0.0;
    var Hy = wide ? (1.0 - 2.0 * 0.50) : -0.40;
    var zoom = wide ? 1.38 : 1.42;
    var stretch = wide ? 1.30 : 1.20;
    // 相机抬高后黑洞本体在视线里偏下：-CAM_Y / CAM * FOCAL
    var uvHoleY = -(1.55 / 14.0) * 1.50;
    // 片元里先 v = uv * zoom + offset，再 v.x /= stretch
    gl.uniform2f(uRes, cw, ch);
    gl.uniform2f(uOffset, -Hx * zoom, uvHoleY - Hy * zoom);
    gl.uniform1f(uZoom, zoom);
    gl.uniform1f(uStretch, stretch);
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
