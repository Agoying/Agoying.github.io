/* 背景动态壁纸：卡冈图雅黑洞（WebGL 光线偏折 + 吸积盘 + 泛光）
 * - 只画在一张全屏 canvas 上，不碰页面内容
 * - 无 WebGL / prefers-reduced-motion 时退回静态画面（画一帧或 CSS 兜底）
 * - 片元着色器按史瓦西度规（rs = 1）用 h² 守恒做测地线积分：
 *   a = -1.5 h² r / r⁵，光线在光子球附近绕行，自然出现暗影、光子环与上下弯弧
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

  var VS_QUAD = [
    'attribute vec2 aPos;',
    'void main(){ gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FS_SCENE = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform vec2  uOffset;
uniform float uZoom;
uniform float uStretch;
uniform float uTime;

const float CAM      = 11.5;
const float CAM_Y    = 0.78;
const float FOCAL    = 1.55;
const float R_IN     = 1.62;
const float R_OUT    = 7.80;
const float R_SINK   = 1.00;
const float TILT     = 0.2967;   // 画面内整体倾斜 17°（逆时针，吸积盘左低右高）
const float SPIN     = 5.5;      // 吸积盘角速度系数（内圈快、外圈慢）
const float DISK_GAIN = 4.0;
const float DISK_ABSORB = 0.9;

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

float fbm(vec3 p) {
  float s = 0.0;
  s += 0.50 * noise3(p);
  p = p * 2.03 + vec3(13.1, 7.2, 4.7);
  s += 0.27 * noise3(p);
  p = p * 2.01 + vec3(5.3, 11.7, 9.2);
  s += 0.15 * noise3(p);
  p = p * 2.03 + vec3(2.1, 3.7, 8.1);
  s += 0.08 * noise3(p);
  return s;
}

// 暖色到白热的吸积盘调色：暗棕 → 铜橙 → 金 → 象牙白
vec3 palette(float b) {
  vec3 dark   = vec3(0.30, 0.08, 0.025);
  vec3 copper = vec3(0.98, 0.38, 0.11);
  vec3 gold   = vec3(1.00, 0.68, 0.35);
  vec3 white  = vec3(1.00, 0.95, 0.89);
  vec3 c = mix(dark, copper, smoothstep(0.02, 0.30, b));
  c = mix(c, gold, smoothstep(0.25, 1.00, b));
  c = mix(c, white, smoothstep(0.85, 2.40, b));
  return c;
}

vec3 starColor(vec3 d) {
  vec3 c = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float sc = (k == 0) ? 42.0 : ((k == 1) ? 88.0 : 176.0);
    vec3 p = d * sc;
    vec3 ip = floor(p);
    vec3 fp = fract(p) - 0.5;
    float h = hash3(ip + float(k) * 3.7);
    float on = smoothstep(0.984, 0.992, h);
    float dd = dot(fp, fp);
    float dotv = smoothstep(0.006, 0.0, dd);
    float b = clamp((h - 0.984) / 0.016, 0.0, 1.0);
    vec3 tint = mix(vec3(0.74, 0.82, 1.0), vec3(1.0, 0.86, 0.66), fract(h * 17.0));
    c += on * dotv * tint * (0.25 + 0.75 * b) * ((k == 0) ? 1.0 : ((k == 1) ? 0.65 : 0.4));
  }
  return c;
}

vec3 skyColor(vec3 d) {
  float n = fbm(d * 2.6 + 4.0);
  vec3 base = vec3(0.009, 0.006, 0.007) * (0.45 + n);
  float band = pow(max(0.0, 1.0 - abs(d.y + 0.14)), 6.0);
  base += vec3(0.020, 0.013, 0.010) * band * (0.25 + 0.75 * fbm(d * 4.2 + 2.0));
  return base;
}

// 盘面上某点的发射（不含竖直密度分布，竖直积分在盘面穿越处做）
// 返回 rgb = HDR 发射强度，a = 归一化密度（用于遮挡后面的光线）
vec4 diskSample(vec3 p, float time, vec3 dir) {
  vec2 q = vec2(p.x / uStretch, p.z);
  float r = length(q);
  if (r < R_IN || r > R_OUT) return vec4(0.0);

  float inner = smoothstep(R_IN, R_IN + 0.26, r);
  float outer = 1.0 - smoothstep(R_OUT - 2.9, R_OUT, r);
  float prof = inner * outer * pow(R_IN / r, 1.35);
  if (prof <= 0.001) return vec4(0.0);

  // 开普勒式差速旋转：内圈快、外圈慢
  float omega = SPIN / pow(r, 1.5);
  float ang = atan(q.y, q.x);
  float a = ang - time * omega;
  vec2 dir2 = vec2(cos(a), sin(a));

  // 半径方向螺旋扰动 + 细丝噪声：形成一圈圈同心亮带与絮状纹理
  float warp = noise3(vec3(dir2 * 1.2, r * 1.6 + 2.0));
  float rw = r + (warp - 0.5) * 0.42;

  float n1 = noise3(vec3(dir2 * 1.4, rw * 8.5));
  float n2 = noise3(vec3(dir2 * 3.2 + 3.1, rw * 18.0 + 7.0));
  float n3 = noise3(vec3(dir2 * 7.2 + 5.0, rw * 4.5 + 2.5));
  float n4 = noise3(vec3(dir2 * 15.0 + 1.9, rw * 4.0 + 8.0));
  float nl = noise3(vec3(dir2 * 2.4 + 1.0, r * 1.2 + 3.0));

  float streak = n1 * 0.46 + n2 * 0.28 + n3 * 0.26;
  streak = smoothstep(0.20, 0.80, streak);

  float clump = smoothstep(0.36, 0.76, nl * 0.55 + n3 * 0.45);
  float grain = mix(0.38, 1.55, n4);

  float profile = prof * (0.16 + 2.10 * streak) * (0.68 + 0.64 * clump) * grain;
  float innerGlow = prof * exp(-max(r - R_IN, 0.0) * 0.85) * 0.85;
  float energy = profile + innerGlow;

  // 相对论性多普勒集束：朝观察者运动的一侧更亮更白，远离的一侧更暗更橙
  vec3 tangent = normalize(vec3(-p.z, 0.0, p.x / (uStretch * uStretch)));
  float mu = dot(tangent, -dir);
  float beta = 0.28 + 0.24 * clamp(R_IN / r, 0.0, 1.0);
  float gamma = inversesqrt(max(0.05, 1.0 - beta * beta));
  float D = 1.0 / (gamma * (1.0 - beta * mu));
  float boost = pow(clamp(D, 0.35, 2.1), 3.0);

  float B = energy * boost;
  vec3 col = palette(B) * B;

  float dens = clamp((0.35 + 0.80 * streak + 0.30 * clump) * prof * 2.0, 0.0, 1.0);
  return vec4(col, dens);
}

// 光线穿过薄盘平面时，沿竖直方向采样几层近似的竖直密度分布，
// 返回 rgb = 该次穿越的总发射贡献，a = 光学厚度（0~1）
vec4 diskCross(vec3 hit, vec3 dir, float t) {
  float r = length(vec2(hit.x / uStretch, hit.z));
  if (r < R_IN * 0.98 || r > R_OUT * 1.02) return vec4(0.0);

  float thick = 0.036 * (0.50 + 0.06 * r);
  float sy = (dir.y >= 0.0) ? max(dir.y, 0.045) : min(dir.y, -0.045);

  vec3 acc = vec3(0.0);
  float dense = 0.0;
  float wsum = 0.0;
  for (int k = -1; k <= 1; k++) {
    float dy = float(k) * thick;
    float w = exp(-0.5 * float(k * k));
    vec3 pp = hit + dir * (dy / sy);
    vec4 s = diskSample(pp, t, dir);
    acc += s.rgb * w;
    dense += s.a * w;
    wsum += w;
  }
  acc /= wsum;
  dense /= wsum;

  float denom = max(abs(dir.y), 0.045);
  float column = min(2.5066 * thick / denom, 2.2);
  return vec4(acc * column * DISK_GAIN, dense * column * DISK_ABSORB);
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - uRes) / uRes.y;
  vec2 v = uv * uZoom + uOffset;
  v.x /= uStretch;
  // 绕黑洞中心把整个画面转 TILT：吸积盘在屏幕上左低右高
  float ct = cos(TILT), st = sin(TILT);
  v = vec2(v.x * ct + v.y * st, -v.x * st + v.y * ct);

  vec3 ro = vec3(0.0, CAM_Y, -CAM);
  vec3 vel = normalize(vec3(v, FOCAL));
  vec3 pos = ro;
  vec3 hvec = cross(ro, vel);
  float h2 = dot(hvec, hvec);

  vec3 col = vec3(0.0);
  float trans = 1.0;
  bool absorbed = false;
  float minR = 1e3;

  for (int i = 0; i < 160; i++) {
    float r2 = dot(pos, pos);
    float r = sqrt(r2);
    if (r < R_SINK) { absorbed = true; break; }
    if (r > 30.0) break;
    minR = min(minR, r);

    float dt = clamp(0.05 * (r - 0.5), 0.022, 0.32);
    if (r < 2.4) dt = min(dt, 0.028);

    // 速度 Verlet（kick-drift-kick）
    vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
    vec3 prev = pos;
    vel += acc * (0.5 * dt);
    pos += vel * dt;
    float nr2 = dot(pos, pos);
    float nr = sqrt(nr2);
    vec3 nacc = -1.5 * h2 * pos / (nr2 * nr2 * nr);
    vel += nacc * (0.5 * dt);

    // 穿越盘面（y 变号）→ 累加吸积盘发射与遮挡
    if (prev.y * pos.y < 0.0) {
      float f = prev.y / (prev.y - pos.y);
      vec3 hit = mix(prev, pos, f);
      vec4 s = diskCross(hit, normalize(vel), uTime);
      col += trans * s.rgb;
      trans *= exp(-s.a);
      if (trans < 0.02) break;
    }
  }

  // 逃逸出去的光线看到星空（被盘挡掉的部分乘上 trans）
  if (!absorbed) {
    vec3 d = normalize(vel);
    col += trans * skyColor(d);
    col += trans * starColor(d) * 0.55;
  }

  // 光子环：贴近光子球掠过的光线补一圈细亮边
  float ring = exp(-pow((minR - 1.50) / 0.045, 2.0));
  col += vec3(1.0, 0.86, 0.66) * ring * 0.10 * trans;

  // 曝光与色调映射
  col *= 1.15;
  col = 1.0 - exp(-col);
  col = pow(col, vec3(0.4545));

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

  var VS_POST = [
    'attribute vec2 aPos;',
    'varying vec2 vUv;',
    'void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  var FS_BRIGHT = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform vec2 uDir;
uniform float uThreshold;
uniform float uSpread;
varying vec2 vUv;
void main() {
  vec3 sum = vec3(0.0);
  float wsum = 0.0;
  for (int i = -4; i <= 4; i++) {
    float fi = float(i);
    vec2 uv = vUv + uDir * fi * uTexel * uSpread;
    vec3 c = texture2D(uTex, uv).rgb;
    float l = max(c.r, max(c.g, c.b));
    float b = smoothstep(uThreshold, min(1.0, uThreshold + 0.24), l);
    float w = exp(-fi * fi * 0.18);
    sum += c * b * w;
    wsum += w;
  }
  gl_FragColor = vec4(sum / wsum, 1.0);
}
`;

  var FS_BLUR = `
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform vec2 uDir;
uniform float uSpread;
varying vec2 vUv;
void main() {
  vec3 sum = vec3(0.0);
  float wsum = 0.0;
  for (int i = -4; i <= 4; i++) {
    float fi = float(i);
    vec2 uv = vUv + uDir * fi * uTexel * uSpread;
    vec3 c = texture2D(uTex, uv).rgb;
    float w = exp(-fi * fi * 0.18);
    sum += c * w;
    wsum += w;
  }
  gl_FragColor = vec4(sum / wsum, 1.0);
}
`;

  var FS_COMP = `
precision mediump float;
uniform sampler2D uScene;
uniform sampler2D uBloom;
varying vec2 vUv;
void main() {
  vec3 s = texture2D(uScene, vUv).rgb;
  vec3 b = texture2D(uBloom, vUv).rgb;
  vec3 o = s + b * 1.25;
  gl_FragColor = vec4(clamp(o, 0.0, 1.0), 1.0);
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

  function makeProgram(vsSrc, fsSrc) {
    var vs = compile(gl.VERTEX_SHADER, vsSrc);
    var fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      var msg = gl.getProgramInfoLog(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(p);
      throw new Error(msg || 'program link failed');
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return p;
  }

  var mainProg;
  try {
    mainProg = makeProgram(VS_QUAD, FS_SCENE);
  } catch (err) {
    canvas.classList.add('spacetime--fallback');
    if (window.console) console.warn('[blackhole]', err && err.message);
    return;
  }

  var mainU = {};
  ['uRes', 'uOffset', 'uZoom', 'uStretch', 'uTime'].forEach(function (n) {
    mainU[n] = gl.getUniformLocation(mainProg, n);
  });

  // 泛光后处理（可选）：失败就用直接渲染
  var postOK = true;
  var progBright = null, progBlur = null, progComp = null;
  var uB = {}, uL = {}, uC = {};
  try {
    progBright = makeProgram(VS_POST, FS_BRIGHT);
    progBlur = makeProgram(VS_POST, FS_BLUR);
    progComp = makeProgram(VS_POST, FS_COMP);
    ['uTex', 'uTexel', 'uDir', 'uThreshold', 'uSpread'].forEach(function (n) {
      uB[n] = gl.getUniformLocation(progBright, n);
    });
    ['uTex', 'uTexel', 'uDir', 'uSpread'].forEach(function (n) {
      uL[n] = gl.getUniformLocation(progBlur, n);
    });
    ['uScene', 'uBloom'].forEach(function (n) {
      uC[n] = gl.getUniformLocation(progComp, n);
    });
  } catch (err2) {
    postOK = false;
    if (window.console) console.warn('[blackhole] bloom disabled:', err2 && err2.message);
  }

  var quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  function useQuad(prog) {
    var loc = gl.getAttribLocation(prog, 'aPos');
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  }

  var sceneT = null, bloomA = null, bloomB = null;

  function freeTarget(o) {
    if (!o) return;
    gl.deleteTexture(o.tex);
    gl.deleteFramebuffer(o.fb);
  }

  function clearTargets() {
    freeTarget(sceneT); freeTarget(bloomA); freeTarget(bloomB);
    sceneT = bloomA = bloomB = null;
  }

  function makeTarget(w, h) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    var fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    var status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (status !== gl.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer incomplete: ' + status);
    return { tex: tex, fb: fb, w: w, h: h };
  }

  function ensureTargets(w, h) {
    if (postOK && sceneT && sceneT.w === w && sceneT.h === h) return;
    clearTargets();
    if (!postOK) return;
    try {
      sceneT = makeTarget(w, h);
      var bw = Math.max(8, Math.floor(w / 4));
      var bh = Math.max(8, Math.floor(h / 4));
      bloomA = makeTarget(bw, bh);
      bloomB = makeTarget(bw, bh);
    } catch (err3) {
      postOK = false;
      clearTargets();
      if (window.console) console.warn('[blackhole] bloom disabled:', err3 && err3.message);
    }
  }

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

    var aspect = w / h;
    var wide = aspect >= 1.15;
    // 黑洞落在屏幕上的位置（屏幕 uv：x 向右、y 向上；Hx 为 -aspect..aspect）
    var Hx = wide ? (2.0 * 0.76 - 1.0) * aspect : 0.0;
    var Hy = wide ? (1.0 - 2.0 * 0.48) : -0.40;
    var zoom = wide ? 1.12 : 1.42;
    var stretch = wide ? 1.22 : 1.15;
    // 相机抬高后黑洞本体在视线里偏下：-CAM_Y / CAM * FOCAL
    var CAM = 11.5, CAM_Y = 0.78, FOCAL = 1.55;
    var uvHoleY = -(CAM_Y / CAM) * FOCAL;

    gl.useProgram(mainProg);
    gl.uniform2f(mainU.uRes, cw, ch);
    gl.uniform2f(mainU.uOffset, -Hx * zoom, uvHoleY - Hy * zoom);
    gl.uniform1f(mainU.uZoom, zoom);
    gl.uniform1f(mainU.uStretch, stretch);

    ensureTargets(cw, ch);
  }

  function bindTex(unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  }

  function render(t) {
    if (postOK && sceneT && bloomA && bloomB) {
      // 1) 主场景 → 离屏纹理
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneT.fb);
      gl.viewport(0, 0, sceneT.w, sceneT.h);
      gl.useProgram(mainProg);
      useQuad(mainProg);
      gl.uniform1f(mainU.uTime, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      var bw = bloomA.w, bh = bloomA.h;

      // 2) 亮度阈值 + 第一次水平模糊 → bloomA
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fb);
      gl.viewport(0, 0, bw, bh);
      gl.useProgram(progBright);
      useQuad(progBright);
      bindTex(0, sceneT.tex);
      gl.uniform1i(uB.uTex, 0);
      gl.uniform2f(uB.uTexel, 1.0 / sceneT.w, 1.0 / sceneT.h);
      gl.uniform2f(uB.uDir, 1.0, 0.0);
      gl.uniform1f(uB.uThreshold, 0.50);
      gl.uniform1f(uB.uSpread, 1.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 3) 竖直模糊 → bloomB
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fb);
      gl.useProgram(progBlur);
      useQuad(progBlur);
      bindTex(0, bloomA.tex);
      gl.uniform1i(uL.uTex, 0);
      gl.uniform2f(uL.uTexel, 1.0 / bw, 1.0 / bh);
      gl.uniform2f(uL.uDir, 0.0, 1.0);
      gl.uniform1f(uL.uSpread, 1.0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 4) 更宽的第二次水平模糊 → bloomA
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomA.fb);
      bindTex(0, bloomB.tex);
      gl.uniform2f(uL.uDir, 1.0, 0.0);
      gl.uniform1f(uL.uSpread, 2.2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 5) 更宽的第二次竖直模糊 → bloomB
      gl.bindFramebuffer(gl.FRAMEBUFFER, bloomB.fb);
      bindTex(0, bloomA.tex);
      gl.uniform2f(uL.uDir, 0.0, 1.0);
      gl.uniform1f(uL.uSpread, 2.2);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // 6) 合成到屏幕
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(progComp);
      useQuad(progComp);
      bindTex(0, sceneT.tex);
      bindTex(1, bloomB.tex);
      gl.uniform1i(uC.uScene, 0);
      gl.uniform1i(uC.uBloom, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return;
    }

    // 无后处理兜底：直接渲染到屏幕
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(mainProg);
    useQuad(mainProg);
    gl.uniform1f(mainU.uTime, t);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  var resizeTimer = 0;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () { resize(); if (reduce) render(0); }, 120);
  });
  resize();

  if (reduce) {
    render(0);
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
    render((now - start) / 1000);
  }
  requestAnimationFrame(loop);
})();
