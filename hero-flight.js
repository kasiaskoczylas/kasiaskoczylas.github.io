// A closed mesh supplies real upper, lower, and edge surfaces during the flight.
// The original PNG remains the parked artwork. No external runtime is needed.
const flight = document.querySelector('.hero-flight');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const duration = 4600;
const layers = [...flight.querySelectorAll('.hero-flight__layer')];
const artwork = flight.querySelector('.hero-flight__ship img');
const bankFrames = [
  [0, 0, 0, 0, 1], [0.12, -5, -8, -5, 0.96],
  [0.32, 18, -30, -12, 0.8], [0.42, 38, -95, 18, 0.72],
  [0.54, 24, -170, 12, 0.32], [0.66, -18, -205, -12, 0.36],
  [0.8, -28, -285, -16, 0.7], [0.92, 8, -350, 4, 0.96],
  [1, 0, -360, 0, 1],
];

function bankAt(progress) {
  const end = bankFrames.findIndex(frame => frame[0] >= progress);
  if (end <= 0) return bankFrames[0].slice(1);
  const a = bankFrames[end - 1], b = bankFrames[end];
  let t = (progress - a[0]) / (b[0] - a[0]);
  t = t * t * (3 - 2 * t);
  return a.slice(1).map((value, i) => value + (b[i + 1] - value) * t);
}

function rotationMatrix(pitch, yaw, roll) {
  const [x, y, z] = [pitch, yaw, roll].map(value => value * Math.PI / 180);
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y);
  const cz = Math.cos(z), sz = Math.sin(z);
  return new Float32Array([
    cz * cy, sz * cy, -sy,
    cz * sy * sx - sz * cx, sz * sy * sx + cz * cx, cy * sx,
    cz * sy * cx + sz * sx, sz * sy * cx - cz * sx, cy * cx,
  ]);
}

class SculptureRenderer {
  constructor(mesh, image) {
    this.surface = document.createElement('canvas');
    const gl = this.surface.getContext('webgl', { alpha: true, antialias: true });
    if (!gl) throw new Error('WebGL is unavailable');
    this.gl = gl;
    this.targets = layers.map(layer => {
      const canvas = layer.querySelector('canvas');
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas is unavailable');
      return { canvas, context, delay: parseFloat(getComputedStyle(layer).getPropertyValue('--echo-delay')) || 0 };
    });
    const vertexSource = `
      attribute vec3 a_position;
      attribute vec3 a_normal;
      attribute vec2 a_uv;
      attribute float a_front;
      uniform mat3 u_rotation;
      uniform float u_scale;
      uniform float u_aspect;
      varying vec3 v_position;
      varying vec3 v_normal;
      varying vec2 v_uv;
      varying float v_front;
      void main() {
        vec3 p = u_rotation * (a_position * u_scale);
        float camera = 3.6;
        float near = 0.1;
        float far = 10.0;
        float depth = -(far + near) / (far - near) * (p.z - camera) - 2.0 * far * near / (far - near);
        gl_Position = vec4(p.x * camera, p.y * camera * u_aspect, depth, camera - p.z);
        v_position = p;
        v_normal = u_rotation * a_normal;
        v_uv = a_uv;
        v_front = a_front;
      }
    `;
    const fragmentSource = `
      precision mediump float;
      uniform sampler2D u_artwork;
      varying vec3 v_position;
      varying vec3 v_normal;
      varying vec2 v_uv;
      varying float v_front;
      void main() {
        vec3 n = normalize(v_normal);
        vec3 view = normalize(vec3(0.0, 0.0, 3.6) - v_position);
        vec3 key = normalize(vec3(-0.7, 0.9, 1.4));
        vec3 fill = normalize(vec3(0.9, -0.3, 0.6));
        vec4 paint = texture2D(u_artwork, v_uv);
        // Transparent edge pixels in the PNG contain white RGB; keep those off the metal rim.
        vec3 painted = mix(vec3(0.19, 0.205, 0.22), paint.rgb, smoothstep(0.97, 0.999, paint.a));
        vec3 base = mix(vec3(0.19, 0.205, 0.22), painted, v_front);
        float diffuse = 0.40 + 0.62 * max(dot(n, key), 0.0) + 0.20 * max(dot(n, fill), 0.0);
        float specular = 0.30 * pow(max(dot(n, normalize(key + view)), 0.0), 64.0);
        float rim = 0.10 * pow(1.0 - max(dot(n, view), 0.0), 3.0);
        gl_FragColor = vec4(base * diffuse + vec3(specular) + vec3(0.75, 0.83, 0.90) * rim, 1.0);
      }
    `;
    const shaders = [];
    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      shaders.push(shader);
      return shader;
    };
    this.program = gl.createProgram();
    gl.attachShader(this.program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(this.program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(this.program));
    shaders.forEach(shader => gl.deleteShader(shader));
    gl.useProgram(this.program);

    const header = new DataView(mesh);
    const vertexCount = header.getUint32(0, true);
    this.indexCount = header.getUint32(4, true);
    const vertexBytes = vertexCount * 9 * 4;
    if (!vertexCount || mesh.byteLength !== 8 + vertexBytes + this.indexCount * 2) throw new Error('Invalid sculpture mesh');
    const vertices = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(mesh, 8, vertexCount * 9), gl.STATIC_DRAW);
    for (const [name, size, offset] of [['a_position', 3, 0], ['a_normal', 3, 12], ['a_uv', 2, 24], ['a_front', 1, 32]]) {
      const location = gl.getAttribLocation(this.program, name);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 36, offset);
    }
    const indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(mesh, 8 + vertexBytes, this.indexCount), gl.STATIC_DRAW);
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    this.rotation = gl.getUniformLocation(this.program, 'u_rotation');
    this.scale = gl.getUniformLocation(this.program, 'u_scale');
    gl.uniform1i(gl.getUniformLocation(this.program, 'u_artwork'), 0);
    gl.uniform1f(gl.getUniformLocation(this.program, 'u_aspect'), image.naturalWidth / image.naturalHeight);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    this.surface.addEventListener('webglcontextlost', event => {
      event.preventDefault();
      stopFlight();
      renderer = undefined;
      this.observer?.disconnect();
      flight.disabled = true;
      flight.classList.remove('has-model');
      flight.dataset.renderer = 'unavailable';
    });
    this.resize();
    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(flight);
  }

  resize() {
    const width = Math.max(1, Math.min(1024, Math.round(flight.clientWidth * Math.min(devicePixelRatio || 1, 1.5))));
    const height = Math.round(width * artwork.naturalHeight / artwork.naturalWidth);
    if (this.surface.width === width && this.surface.height === height) return;
    this.surface.width = width;
    this.surface.height = height;
    this.gl.viewport(0, 0, width, height);
    this.targets.forEach(({ canvas }) => { canvas.width = width; canvas.height = height; });
    if (flight.classList.contains('is-flying')) this.draw(elapsed());
  }

  draw(time) {
    const gl = this.gl;
    this.targets.forEach(({ canvas, context, delay }) => {
      const progress = Math.max(0, Math.min(1, (time - delay) / duration));
      const [pitch, yaw, roll, scale] = bankAt(progress);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniformMatrix3fv(this.rotation, false, rotationMatrix(pitch, yaw, roll));
      gl.uniform1f(this.scale, scale);
      gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(this.surface, 0, 0);
    });
  }
}

let renderer;
let loading;
let frame;
let startedAt = 0;
let pausedAt = 0;
let pausedDuration = 0;
function elapsed() { return (pausedAt || performance.now()) - startedAt - pausedDuration; }
function drawFlight() {
  renderer.draw(elapsed());
  if (flight.classList.contains('is-flying') && !pausedAt) frame = requestAnimationFrame(drawFlight);
}
function stopFlight() {
  cancelAnimationFrame(frame);
  pausedAt = 0;
  flight.classList.remove('is-flying', 'is-paused');
  flight.setAttribute('aria-label', "Replay the dark sculpture's starship flight");
}
function playFlight() {
  if (!renderer || motionPreference.matches || document.hidden || flight.classList.contains('is-flying')) return;
  startedAt = performance.now();
  pausedAt = pausedDuration = 0;
  renderer.draw(0);
  flight.classList.add('is-flying');
  flight.setAttribute('aria-label', "Pause the dark sculpture's starship flight");
  frame = requestAnimationFrame(drawFlight);
}
async function prepareFlight() {
  if (renderer || loading || motionPreference.matches) return;
  loading = true;
  try {
    const [mesh] = await Promise.all([
      fetch(new URL('images/hero-sculpture-mesh.bin', import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Sculpture mesh could not be loaded');
        return response.arrayBuffer();
      }),
      artwork.decode(),
    ]);
    renderer = new SculptureRenderer(mesh, artwork);
    flight.classList.add('has-model');
    flight.dataset.renderer = 'webgl';
    flight.disabled = motionPreference.matches;
    playFlight();
  } catch (error) {
    // Keep the original static artwork if graphics support or asset loading fails.
    flight.disabled = true;
    flight.dataset.renderer = 'unavailable';
    console.warn('Hero flight unavailable:', error);
  } finally {
    loading = false;
  }
}
flight.addEventListener('click', () => {
  if (!flight.classList.contains('is-flying')) return playFlight();
  if (pausedAt) {
    pausedDuration += performance.now() - pausedAt;
    pausedAt = 0;
    flight.classList.remove('is-paused');
    flight.setAttribute('aria-label', "Pause the dark sculpture's starship flight");
    frame = requestAnimationFrame(drawFlight);
  } else {
    pausedAt = performance.now();
    cancelAnimationFrame(frame);
    flight.classList.add('is-paused');
    flight.setAttribute('aria-label', "Resume the dark sculpture's starship flight");
  }
});
flight.addEventListener('animationend', event => {
  if (event.animationName === 'hero-flight-orbit' && event.target.classList.contains('hero-flight__echo--last')) stopFlight();
});
motionPreference.addEventListener('change', () => {
  if (motionPreference.matches) stopFlight();
  flight.disabled = motionPreference.matches || !renderer;
  if (!motionPreference.matches) prepareFlight();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stopFlight(); });
prepareFlight();
