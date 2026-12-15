// GLSL for "The Stack". GLSL ES 1.0 so it runs on WebGL1 and WebGL2.
// Every fragment shader writes premultiplied colour. uAdd (0..1) turns a layer from normal
// blending (light theme) into additive light (dark theme) by lowering the alpha it writes.

export const glassVert = /* glsl */ `
attribute vec3 position;
attribute vec3 normal;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
varying vec3 vN;
varying vec3 vW;
varying vec3 vL;
void main() {
vec4 w = modelMatrix * vec4(position, 1.0);
vN = mat3(modelMatrix) * normal;
vW = w.xyz;
vL = position;
gl_Position = projectionMatrix * viewMatrix * w;
}`;

export const glassFrag = /* glsl */ `
precision highp float;
uniform vec3 cameraPosition;
uniform vec3 uBase;
uniform vec3 uRim;
uniform vec3 uCore;
uniform vec3 uSky;
uniform vec3 uFloor;
uniform vec3 uKeyDir;
uniform vec3 uFillDir;
uniform float uAlpha;
uniform float uBoost;
uniform float uFlash;
uniform float uCoreI;
uniform float uDark;
uniform float uWarm;
varying vec3 vN;
varying vec3 vW;
varying vec3 vL;
void main() {
vec3 N = normalize(vN);
if (!gl_FrontFacing) N = -N;
vec3 V = normalize(cameraPosition - vW);
float ndv = clamp(dot(N, V), 0.0, 1.0);
float F = pow(1.0 - ndv, 3.0);
float key = max(dot(N, uKeyDir), 0.0);
float fill = max(dot(N, uFillDir), 0.0);
vec3 H = normalize(uKeyDir + V);
float spec = pow(max(dot(N, H), 0.0), 40.0);
vec3 R = reflect(-V, N);
vec3 env = mix(uFloor, uSky, smoothstep(-0.35, 0.55, R.y));
float r = length(vL.xz);
float bloom = exp(-r * r * 2.2) * (0.35 + 0.65 * abs(N.y));
vec3 bloomCol = mix(uCore, vec3(1.0, 0.93, 0.86), uWarm);
float face = smoothstep(0.0, 1.0, 1.0 - r * 0.55);
vec3 col = uBase * (0.62 + 0.38 * key) * mix(0.94, 1.0, face);
col += uRim * fill * 0.35;
col = mix(col, env, F * 0.55);
col += bloomCol * bloom * uCoreI * (mix(0.45, 0.7, uDark) + uBoost * 1.2) * (1.0 - 0.5 * uWarm);
col = mix(col, uRim, clamp(F * (mix(0.42, 0.6, uDark) + uBoost), 0.0, 1.0));
col += uFlash * uBase * 0.6;
float under = smoothstep(0.1, -0.6, N.y);
float nearN = smoothstep(0.035, 0.065, abs(vL.y)) * (1.0 - abs(N.y));
col *= 1.0 - 0.18 * max(under, nearN * 0.6);
col += spec * mix(0.85, 0.6, uDark);
float a = mix(uAlpha, 0.85, F);
a = clamp(a + spec * 0.5 + uFlash * 0.25, 0.0, 1.0);
gl_FragColor = vec4(col * a, a);
}`;

export const coreFrag = /* glsl */ `
precision highp float;
uniform vec3 cameraPosition;
uniform vec3 uCore;
uniform float uI;
uniform float uPulse;
uniform float uAdd;
uniform vec3 uOrigin;
varying vec3 vN;
varying vec3 vW;
void main() {
vec3 N = normalize(vN);
vec3 V = normalize(cameraPosition - vW);
float ndv = clamp(dot(N, V), 0.0, 1.0);
float body = pow(ndv, 1.4);
float y = vW.y - uOrigin.y;
float band = exp(-pow((y - uPulse) / 0.16, 2.0));
float i = clamp(body * (uI + band * 1.4), 0.0, 1.4);
vec3 c = mix(uCore, vec3(1.0), clamp(band * body * 0.55, 0.0, 1.0));
float a = clamp(i, 0.0, 1.0);
gl_FragColor = vec4(c * i, a * (1.0 - uAdd));
}`;

// Screen-facing quad with a radial falloff: the glow behind the stack and the contact shadow under it.
export const quadVert = /* glsl */ `
attribute vec3 position;
attribute vec2 uv;
uniform mat4 modelMatrix;
uniform mat4 viewMatrix;
uniform mat4 projectionMatrix;
varying vec2 vUv;
void main() {
vUv = uv * 2.0 - 1.0;
gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
}`;

export const screenVert = /* glsl */ `
attribute vec3 position;
void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// Glow behind the stack, in screen space so it always fades out before the canvas edge.
export const glowFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uAdd;
uniform vec3 uView;
void main() {
float d = length(gl_FragCoord.xy - uView.xy) / uView.z;
float g = exp(-d * d * 2.6) * (1.0 - smoothstep(0.45, 1.0, d));
float a = g * uOpacity;
gl_FragColor = vec4(uColor * a, a * (1.0 - uAdd));
}`;

export const shadowFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
varying vec2 vUv;
void main() {
vec2 p = vUv;
float d = length(p);
float s = exp(-d * d * 4.0) * 0.7 + exp(-d * d * 14.0) * 0.5;
s *= 1.0 - smoothstep(0.8, 1.0, d);
float a = s * uOpacity;
gl_FragColor = vec4(uColor * a, a);
}`;

// Soft vertical beam drawn over the glass: the core's light scattering through the frosted layers.
export const beamFrag = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uI;
uniform float uPulse;
uniform float uAdd;
varying vec2 vUv;
void main() {
float x = vUv.x;
float y = vUv.y;
float core = exp(-x * x * 900.0);
float halo = exp(-x * x * mix(22.0, 60.0, uAdd));
float ends = smoothstep(1.0, 0.72, abs(y));
float band = exp(-pow((y - uPulse) / 0.12, 2.0)) * exp(-x * x * 18.0);
float i = (core * mix(0.35, 0.9, uAdd) + halo * mix(0.42, 0.35, uAdd)) * ends * uI + band * 0.9;
vec3 c = mix(uColor, vec3(1.0), core * 0.5 * uAdd + band * 0.35);
float a = clamp(i, 0.0, 1.0);
gl_FragColor = vec4(c * a, a * (1.0 - uAdd) * 0.85);
}`;
