export const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`

/* One full-screen pass. The height of the page at every pixel comes from the
 * inflated drawing (field.js) plus whatever a finger is doing to it (the
 * membrane in stage.js), and the rest is light.
 *
 * Going from one scene to the next, thing A melts, swells and floods the
 * window until it IS the next page; then thing B rises out of that page. */
export const FRAG = `#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 o;

uniform vec2 uView;
uniform float uDpr;
uniform vec4 uDom;
uniform sampler2D uA, uB, uMeltA, uSim, uPrA, uPrB;
uniform vec2 uSimRes, uMeltRes, uResA, uResB;
uniform vec2 uRise;      // how inflated A and B are, 1 = fully
uniform float uMelt;     // 0..1, A turning to goo
uniform float uGrow;     // px A has swollen by
uniform float uGone;     // 0..1, A taking the colour of the next page
uniform float uSettle;   // 0..1, A lying flat as the next page
uniform vec3 uBgA, uBgB, uBodyA, uBodyB;
uniform vec4 uRectA, uRectB, uCropA, uCropB;
uniform vec2 uHasPr, uFlat;

const float LIP = 70.;

vec4 bspline(float x){
  float i = 1. - x, x2 = x*x, x3 = x2*x;
  return vec4(i*i*i, 3.*x3 - 6.*x2 + 4., -3.*x3 + 3.*x2 + 3.*x + 1., x3) / 6.;
}
vec4 smoothTex(sampler2D t, vec2 at, vec2 res){
  vec2 uv = at * res - .5;
  vec2 i = floor(uv), f = uv - i;
  vec4 wx = bspline(f.x), wy = bspline(f.y);
  vec2 gx = vec2(wx.x + wx.y, wx.z + wx.w), gy = vec2(wy.x + wy.y, wy.z + wy.w);
  vec2 hx = vec2(wx.y / gx.x - .5, wx.w / gx.y + 1.5), hy = vec2(wy.y / gy.x - .5, wy.w / gy.y + 1.5);
  vec2 s = 1. / res;
  vec4 a = texture(t, (i + vec2(hx.x, hy.x)) * s), b = texture(t, (i + vec2(hx.y, hy.x)) * s);
  vec4 c = texture(t, (i + vec2(hx.x, hy.y)) * s), d = texture(t, (i + vec2(hx.y, hy.y)) * s);
  return mix(mix(d, c, gx.x), mix(b, a, gx.x), gy.x);
}
vec2 toUv(vec2 p){ return (p - uDom.xy) / uDom.zw; }
vec3 simAt(vec2 p){ return smoothTex(uSim, toUv(p), uSimRes).xyz; }

// distance to the outline (negative inside), and fullness
vec2 fieldAt(int k, vec2 p){
  vec2 uv = toUv(p), f;
  if (k == 0) {
    f = smoothTex(uA, uv, uResA).rg;
    if (uMelt > 0.) f.x = mix(f.x, smoothTex(uMeltA, uv, uMeltRes).r, uMelt) - uGrow;
    f.x += (1. - min(uRise.x, 1.)) * 9.;
  } else {
    f = smoothTex(uB, uv, uResB).rg;
    f.x += (1. - min(uRise.y, 1.)) * 9.;
  }
  return f;
}
float tall(int k, vec2 p, vec3 s){
  vec2 f = fieldAt(k, p - s.xy);
  float D = max(-f.x, 0.);
  float h = 1.22 * sqrt(2. * D * max(f.y, 0.));
  if (k == 0 && uMelt > 0.) {
    float c = 1. - min(D / LIP, 1.);
    h = mix(h, LIP * .9 * sqrt(max(1. - c * c, 0.)), smoothstep(0., .6, uMelt));
  }
  h *= k == 0 ? uRise.x : uRise.y;
  return max(h + s.z * smoothstep(0., 26., h), 0.);
}
float softbox(vec3 r, vec3 c, vec2 size, float edge){
  float t = dot(r, c);
  vec3 u = normalize(cross(vec3(0., 1., 0.), c)), v = cross(c, u);
  vec2 q = abs(vec2(dot(r, u), dot(r, v)) / max(t, .001)) - size;
  return step(0., t) * smoothstep(edge, -edge, q.x) * smoothstep(edge, -edge, q.y);
}
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }

const float E = 2.;
const vec3 KEY = vec3(-.4659, -.6709, .5777);

// the bare page, with any dent in it
vec3 page(vec3 bg, vec2 dz){
  vec3 n = normalize(vec3(-dz * .8, 1.));
  return bg * (1. + (dot(n, KEY) - KEY.z) * 1.05);
}
// what the thing throws on the page around it
vec3 shaded(vec3 col, vec3 bg, int k, vec2 q, float d, float rise){
  float far = fieldAt(k, q - vec2(16., 26.) * rise).x;
  float drop = smoothstep(58., -26., far) * .5 + exp(-max(d, 0.) / 9.) * .3;
  return mix(col, bg * bg * .62, clamp(drop * rise, 0., .82));
}
vec3 lightUp(int k, vec2 p, vec3 s, vec3 sx, vec3 sy, vec3 base, vec3 bg, float matte){
  float hx = tall(k, p + vec2(E, 0.), sx), lx = tall(k, p - vec2(E, 0.), 2. * s - sx);
  float hy = tall(k, p + vec2(0., E), sy), ly = tall(k, p - vec2(0., E), 2. * s - sy);
  vec3 n = normalize(vec3(-(hx - lx), -(hy - ly), 2. * E));
  float up = -n.y;
  float nl = dot(n, KEY) * .5 + .5;
  // body: brighter where it faces the light, deeper and more saturated where
  // it turns away, never grey
  vec3 rich = base * mix(vec3(1.), base, .6);
  float turn = smoothstep(.98, .3, nl);
  vec3 c = mix(base * 1.06 + .016, base * .905, smoothstep(0., .45, turn));  // flat = base
  c = mix(c, rich * .74, smoothstep(.35, 1., turn));
  c = mix(c, rich * .82, pow(1. - n.z, 3.) * .5 * (1. - matte * .6));
  // light coming back up from the page
  c += bg * base * pow(max(-up, 0.), 1.6) * .34;
  // the studio: a tall window on the left, a lamp above it, and a faint strip
  // on the right
  vec3 r = reflect(vec3(0., 0., -1.), n);
  r.y = -r.y;
  float k1 = softbox(r, normalize(vec3(-.86, .3, .42)), vec2(.13, 1.15), .05);
  float k2 = softbox(r, normalize(vec3(-.42, .84, .34)), vec2(.5, .16), .06);
  float k3 = softbox(r, normalize(vec3(.96, .1, .2)), vec2(.07, .9), .08);
  // a pressed spot sits in its own shadow
  c *= mix(1., .8, smoothstep(-6., -70., s.z));
  float shine = mix(1., .3, matte);
  c = mix(c, vec3(1.), max(k1, k2) * .82 * shine);
  return c + (base * .5 + .3) * k3 * .42 * shine;
}
vec3 printed(vec3 body, sampler2D t, vec2 q, vec4 rect, vec4 crop, float on){
  if (on < .5) return body;
  vec2 uv = (q - rect.xy) / rect.zw, per = crop.zw / rect.zw / uDpr;
  vec4 c = textureGrad(t, crop.xy + clamp(uv, .002, .998) * crop.zw, vec2(per.x, 0.), vec2(0., per.y));
  return mix(body, lin(c.rgb), c.a);
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, uView.y * uDpr - gl_FragCoord.y) / uDpr;
  float aa = .75 / uDpr;
  vec3 s = simAt(p), sx = simAt(p + vec2(E, 0.)), sy = simAt(p + vec2(0., E));
  vec2 dz = vec2(sx.z - s.z, sy.z - s.z) / E;
  vec2 q = p - s.xy;
  vec3 bgA = lin(uBgA), bgB = lin(uBgB);
  vec3 col = page(bgA, dz);

  if (uSettle < 1.) {
    if (uRise.x > .001) {
      float d = fieldAt(0, q).x;
      col = shaded(col, bgA, 0, q, d, min(uRise.x, 1.));
      float cover = smoothstep(aa, -aa, d);
      if (cover > 0.) {
        // the picture swells with the thing it is printed on
        vec4 rect = uRectA + vec4(-uGrow, -uGrow, 2. * uGrow, 2. * uGrow);
        vec3 base = printed(lin(uBodyA), uPrA, q, rect, uCropA, uHasPr.x);
        base = mix(mix(bgA, base, smoothstep(0., .5, uRise.x)), bgB, uGone);
        vec3 c = lightUp(0, p, s, sx, sy, base, bgA, mix(uFlat.x, 0., uGone));
        col = mix(col, c, cover);
      }
    }
    if (uSettle > 0.) col = mix(col, page(bgB, dz), uSettle);
  } else {
    col = page(bgB, dz);
  }

  if (uRise.y > .001) {
    float d = fieldAt(1, q).x;
    col = shaded(col, bgB, 1, q, d, min(uRise.y, 1.));
    float cover = smoothstep(aa, -aa, d);
    if (cover > 0.) {
      vec3 base = printed(lin(uBodyB), uPrB, q, uRectB, uCropB, uHasPr.y);
      base = mix(bgB, base, smoothstep(0., .5, uRise.y));
      vec3 c = lightUp(1, p, s, sx, sy, base, bgB, uFlat.y);
      col = mix(col, c, cover);
    }
  }
  o = vec4(pow(max(col, 0.), vec3(1. / 2.2)), 1.);
}`
