#version 300 es
precision highp float;

uniform float u_time;
uniform vec2 u_resolution;
uniform float u_pixelRatio;
uniform float u_offsetX;
uniform vec4 u_colorBack;
uniform vec4 u_colorFront;

out vec4 fragColor;

const float PX_SIZE = 2.5;
const float SCALE = 0.7;
const mat2 ROT45 = mat2(
  0.7071067811865476, 0.7071067811865476,
  -0.7071067811865476, 0.7071067811865476
);

const int BAYER_4X4[16] = int[16](
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5
);

void main() {
  vec2 cssUV = vec2(gl_FragCoord.x / u_resolution.x, 1.0 - gl_FragCoord.y / u_resolution.y);
  float r = length((cssUV - vec2(0.5, 0.4)) / vec2(0.6, 0.65));
  if (r >= 0.9) {
    fragColor = vec4(0.0);
    return;
  }
  float mask = clamp((0.9 - r) / 0.65, 0.0, 1.0);

  float t = 0.5 * u_time;

  float pxSize = PX_SIZE * u_pixelRatio;
  vec2 pxSizeUV = (gl_FragCoord.xy - 0.5 * u_resolution) / pxSize;
  vec2 canvasPixelizedUV = (floor(pxSizeUV) + 0.5) * pxSize;

  float minDim = min(u_resolution.x, u_resolution.y);
  vec2 shapeUV = canvasPixelizedUV / u_resolution;
  shapeUV.x -= u_offsetX * (minDim / u_resolution.x);
  shapeUV = (shapeUV * u_resolution) / (u_pixelRatio * SCALE);
  shapeUV = ROT45 * shapeUV + 0.5;

  shapeUV *= 0.003;
  for (float i = 1.0; i < 6.0; i++) {
    shapeUV.x += (0.6 / i) * cos(i * 2.5 * shapeUV.y + t);
    shapeUV.y += (0.6 / i) * cos(i * 1.5 * shapeUV.x + t);
  }

  float shape = 0.15 / max(0.001, abs(sin(t - shapeUV.y - shapeUV.x)));
  shape = smoothstep(0.02, 1.0, shape);

  ivec2 pos = ivec2(fract(pxSizeUV / 4.0) * 4.0);
  float dithering = float(BAYER_4X4[pos.y * 4 + pos.x]) / 16.0 - 0.5;
  float res = step(0.5, shape + dithering);

  vec3 fgColor = u_colorFront.rgb * u_colorFront.a;
  float fgOpacity = u_colorFront.a;
  vec3 bgColor = u_colorBack.rgb * u_colorBack.a;
  float bgOpacity = u_colorBack.a;

  vec3 color = fgColor * res;
  float opacity = fgOpacity * res;
  color += bgColor * (1.0 - opacity);
  opacity += bgOpacity * (1.0 - opacity);

  fragColor = vec4(color, opacity) * mask;
}
