export const VERTEX_SHADER = `
attribute vec2 a_position;
attribute float a_size;
attribute vec4 a_color;
uniform vec2 u_resolution;
varying vec4 v_color;

void main() {
  vec2 clipSpace = ((a_position / u_resolution) * 2.0) - 1.0;
  gl_Position = vec4(clipSpace * vec2(1, -1), 0.0, 1.0);
  gl_PointSize = a_size;
  v_color = a_color;
}
`;

export const FRAGMENT_SHADER = `
precision mediump float;
varying vec4 v_color;

void main() {
  vec2 coord = gl_PointCoord - vec2(0.5);
  float dist = length(coord);
  if (dist > 0.5) discard;
  float core = 1.0 - smoothstep(0.0, 0.2, dist);
  float glow = 1.0 - smoothstep(0.2, 0.5, dist);
  float alpha = core * 0.9 + glow * 0.4;
  gl_FragColor = vec4(v_color.rgb * (core + glow), v_color.a * alpha);
}
`;

export const FULLSCREEN_VERTEX_SHADER = `
attribute vec2 a_position;

void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const FULLSCREEN_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D u_texture;
uniform vec2 u_resolution;
uniform float u_dpr;
uniform float u_opacity;

void main() {
  vec2 uv = (gl_FragCoord.xy / u_dpr) / u_resolution;
  vec4 color = texture2D(u_texture, uv);
  gl_FragColor = vec4(color.rgb, color.a * u_opacity);
}
`;
