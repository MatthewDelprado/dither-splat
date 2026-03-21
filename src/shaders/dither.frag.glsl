uniform sampler2D uTexture;
uniform sampler2D uDepth;
uniform vec2 uMouse;
uniform float uParallaxStrength;
uniform float uDitherScale;

varying vec2 vUv;

// 8x8 Bayer ordered dithering matrix (values 0–63, divide by 64 for threshold)
float bayer8(vec2 coord) {
  int x = int(mod(coord.x, 8.0));
  int y = int(mod(coord.y, 8.0));

  // Row-major 8x8 Bayer matrix
  int matrix[64];
  matrix[0]  =  0; matrix[1]  = 32; matrix[2]  =  8; matrix[3]  = 40;
  matrix[4]  =  2; matrix[5]  = 34; matrix[6]  = 10; matrix[7]  = 42;
  matrix[8]  = 48; matrix[9]  = 16; matrix[10] = 56; matrix[11] = 24;
  matrix[12] = 50; matrix[13] = 18; matrix[14] = 58; matrix[15] = 26;
  matrix[16] = 12; matrix[17] = 44; matrix[18] =  4; matrix[19] = 36;
  matrix[20] = 14; matrix[21] = 46; matrix[22] =  6; matrix[23] = 38;
  matrix[24] = 60; matrix[25] = 28; matrix[26] = 52; matrix[27] = 20;
  matrix[28] = 62; matrix[29] = 30; matrix[30] = 54; matrix[31] = 22;
  matrix[32] =  3; matrix[33] = 35; matrix[34] = 11; matrix[35] = 43;
  matrix[36] =  1; matrix[37] = 33; matrix[38] =  9; matrix[39] = 41;
  matrix[40] = 51; matrix[41] = 19; matrix[42] = 59; matrix[43] = 27;
  matrix[44] = 49; matrix[45] = 17; matrix[46] = 57; matrix[47] = 25;
  matrix[48] = 15; matrix[49] = 47; matrix[50] =  7; matrix[51] = 39;
  matrix[52] = 13; matrix[53] = 45; matrix[54] =  5; matrix[55] = 37;
  matrix[56] = 63; matrix[57] = 31; matrix[58] = 55; matrix[59] = 23;
  matrix[60] = 61; matrix[61] = 29; matrix[62] = 53; matrix[63] = 21;

  return float(matrix[y * 8 + x]) / 64.0;
}

void main() {
  // Sample depth at current UV
  float depth = texture2D(uDepth, vUv).r;

  // Parallax: offset UVs based on mouse position and depth
  // Foreground (bright depth) shifts more; background (dark) shifts less
  vec2 mouseOffset = (uMouse - 0.5) * depth * uParallaxStrength;
  vec2 displacedUV = vUv + mouseOffset;

  // Clamp to avoid sampling outside texture bounds
  displacedUV = clamp(displacedUV, 0.0, 1.0);

  // Sample color at displaced UV
  vec3 color = texture2D(uTexture, displacedUV).rgb;

  // Perceptual grayscale
  float luma = dot(color, vec3(0.299, 0.587, 0.114));

  // Scale fragment coord for chunky pixel dithering
  vec2 ditherCoord = floor(gl_FragCoord.xy / uDitherScale);

  // Apply Bayer threshold
  float threshold = bayer8(ditherCoord);
  float dithered = step(threshold, luma);

  gl_FragColor = vec4(vec3(dithered), 1.0);
}
