import { VERTEX_SHADER, FRAGMENT_SHADER, FULLSCREEN_VERTEX_SHADER, FULLSCREEN_FRAGMENT_SHADER } from './shaders.js';

export function createRenderer(canvas, options = {}) {
  if (!canvas) throw new TypeError('Expected canvas element');
  const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (!gl) throw new Error('WebGL not supported');

  const trailEnabled = options.trail ?? false;

  function createShader(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const kind = type === gl.VERTEX_SHADER ? 'Vertex' : 'Fragment';
      throw new Error(`${kind} shader compilation failed: ${gl.getShaderInfoLog(shader)}`);
    }
    return shader;
  }

  function createProgram(vsSource, fsSource) {
    const prog = gl.createProgram();
    gl.attachShader(prog, createShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(prog, createShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(`Program link failed: ${gl.getProgramInfoLog(prog)}`);
    }
    return prog;
  }

  const program = createProgram(VERTEX_SHADER, FRAGMENT_SHADER);

  const aPosition = gl.getAttribLocation(program, 'a_position');
  const aSize = gl.getAttribLocation(program, 'a_size');
  const aColor = gl.getAttribLocation(program, 'a_color');
  const uResolution = gl.getUniformLocation(program, 'u_resolution');

  const positionBuffer = gl.createBuffer();
  const sizeBuffer = gl.createBuffer();
  const colorBuffer = gl.createBuffer();

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  let maxCount = 0;
  let positions = new Float32Array(0);
  let sizes = new Float32Array(0);
  let colors = new Float32Array(0);

  // FBO trail resources
  let fboA = null;
  let fboB = null;
  let readFbo = null;
  let writeFbo = null;
  let fboWidth = 0;
  let fboHeight = 0;
  let fullscreenProgram = null;
  let fullscreenAPosition = -1;
  let fullscreenUResolution = null;
  let fullscreenUTexture = null;
  let fullscreenUOpacity = null;
  let fullscreenUDpr = null;
  let fullscreenBuffer = null;

  function createFbo(w, h) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    return { fbo, texture, width: w, height: h };
  }

  function ensureFbos() {
    const w = canvas.width;
    const h = canvas.height;
    if (w === 0 || h === 0) return false;
    if (fboWidth === w && fboHeight === h) return true;

    if (fboA) {
      gl.deleteFramebuffer(fboA.fbo);
      gl.deleteTexture(fboA.texture);
      gl.deleteFramebuffer(fboB.fbo);
      gl.deleteTexture(fboB.texture);
    }

    fboA = createFbo(w, h);
    fboB = createFbo(w, h);
    readFbo = fboA;
    writeFbo = fboB;
    fboWidth = w;
    fboHeight = h;

    if (!fullscreenProgram) {
      fullscreenProgram = createProgram(FULLSCREEN_VERTEX_SHADER, FULLSCREEN_FRAGMENT_SHADER);
      fullscreenAPosition = gl.getAttribLocation(fullscreenProgram, 'a_position');
      fullscreenUResolution = gl.getUniformLocation(fullscreenProgram, 'u_resolution');
      fullscreenUTexture = gl.getUniformLocation(fullscreenProgram, 'u_texture');
      fullscreenUOpacity = gl.getUniformLocation(fullscreenProgram, 'u_opacity');
      fullscreenUDpr = gl.getUniformLocation(fullscreenProgram, 'u_dpr');
      fullscreenBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, fullscreenBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
      ]), gl.STATIC_DRAW);
    }
    return true;
  }

  function drawFullscreenQuad(prog, aPos, buffer, uRes, uTex, uOpacity, uDpr, tex, opacity) {
    const dpr = canvas.width / canvas.clientWidth || 1;
    gl.useProgram(prog);
    gl.uniform2f(uRes, canvas.clientWidth, canvas.clientHeight);
    gl.uniform1f(uDpr, dpr);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(uTex, 0);
    gl.uniform1f(uOpacity, opacity);

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disableVertexAttribArray(aPos);
  }

  function swapFbos() {
    const tmp = readFbo;
    readFbo = writeFbo;
    writeFbo = tmp;
  }

  return {
    getTrailState() {
      if (!trailEnabled) return { enabled: false };
      return {
        enabled: true,
        fboSize: { width: fboWidth, height: fboHeight },
        readFboIndex: readFbo === fboA ? 0 : 1,
        writeFboIndex: writeFbo === fboA ? 0 : 1,
      };
    },
    resize() {
      if (canvas.clientWidth === 0 || canvas.clientHeight === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    render(particles) {
      if (!particles || !Array.isArray(particles)) {
        throw new TypeError('Expected array of particles');
      }

      const count = particles.length;
      if (count > maxCount) {
        maxCount = Math.max(1, 1 << (32 - Math.clz32(count - 1)));
        positions = new Float32Array(maxCount * 2);
        sizes = new Float32Array(maxCount);
        colors = new Float32Array(maxCount * 4);
      }

      const logicalWidth = canvas.clientWidth;
      const logicalHeight = canvas.clientHeight;

      for (let i = 0; i < count; i++) {
        const p = particles[i];
        positions[i * 2] = p.x + logicalWidth / 2;
        positions[i * 2 + 1] = p.y + logicalHeight / 2;
        sizes[i] = p.size;
        colors[i * 4] = p.r;
        colors[i * 4 + 1] = p.g;
        colors[i * 4 + 2] = p.b;
        colors[i * 4 + 3] = p.a;
      }

      if (trailEnabled) {
        if (!ensureFbos()) {
          return;
        }

        // Fade pass: draw previous frame into write FBO with low alpha
        gl.bindFramebuffer(gl.FRAMEBUFFER, writeFbo.fbo);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        // Draw fullscreen quad with previous texture at fade opacity
        drawFullscreenQuad(fullscreenProgram, fullscreenAPosition, fullscreenBuffer, fullscreenUResolution, fullscreenUTexture, fullscreenUOpacity, fullscreenUDpr, readFbo.texture, 0.85);

        // Draw particles on top of the faded frame
        gl.useProgram(program);
        gl.uniform2f(uResolution, logicalWidth, logicalHeight);

        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions.subarray(0, count * 2), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, sizes.subarray(0, count), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aSize);
        gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, colors.subarray(0, count * 4), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, count);

        // Unbind FBO and draw full-screen quad to canvas using write FBO texture
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.blendFunc(gl.ONE, gl.ZERO); // Replace canvas content
        drawFullscreenQuad(fullscreenProgram, fullscreenAPosition, fullscreenBuffer, fullscreenUResolution, fullscreenUTexture, fullscreenUOpacity, fullscreenUDpr, writeFbo.texture, 1.0);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        swapFbos();
      } else {
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        gl.useProgram(program);
        gl.uniform2f(uResolution, logicalWidth, logicalHeight);

        gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions.subarray(0, count * 2), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aPosition);
        gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, sizes.subarray(0, count), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aSize);
        gl.vertexAttribPointer(aSize, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, colors.subarray(0, count * 4), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(aColor);
        gl.vertexAttribPointer(aColor, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, count);
      }
    },
  };
}
