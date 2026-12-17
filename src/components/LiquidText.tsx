import { useEffect, useRef } from 'react';

const VERT_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = (a_position + 1.0) * 0.5;
  v_uv.y = 1.0 - v_uv.y;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;
uniform sampler2D u_texture;
uniform vec2 u_mouse;
uniform float u_intensity;
uniform float u_time;
uniform float u_aspect;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
        + i.x + vec3(0.0, i1.x, 1.0 ));
  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = v_uv;
  
  if (u_intensity > 0.001) {
    vec2 diff = uv - u_mouse;
    diff.x *= u_aspect;
    float dist = length(diff);
    
    // Smooth localized falloff radius (~85px)
    float radius = 0.28;
    float falloff = smoothstep(radius, 0.0, dist);
    
    if (falloff > 0.0) {
      float wave = sin(dist * 28.0 - u_time * 4.5) * 0.5 + 0.5;
      float n1 = snoise(uv * 7.0 + vec2(u_time * 0.6, u_time * 0.4));
      float n2 = snoise(uv * 12.0 - vec2(u_time * 0.5, u_time * 0.7));
      
      vec2 dir = normalize(diff + vec2(n1, n2) * 0.08 + 0.0001);
      float displacement = (wave * 0.016 + n1 * 0.022 + n2 * 0.012) * falloff * u_intensity;
      uv += dir * displacement;
    }
  }

  gl_FragColor = texture2D(u_texture, uv);
}
`;

export function LiquidText() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = (canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false }) ||
      canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: false })) as WebGLRenderingContext | null;

    if (!gl) return;

    // Compile Shaders
    function createShader(type: number, src: string) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, src);
      gl!.compileShader(shader);
      return shader;
    }

    const vertShader = createShader(gl.VERTEX_SHADER, VERT_SRC);
    const fragShader = createShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    const program = gl.createProgram()!;
    gl.attachShader(program, vertShader);
    gl.attachShader(program, fragShader);
    gl.linkProgram(program);
    gl.useProgram(program);

    // Full screen quad
    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
        -1,  1,
         1, -1,
         1,  1,
      ]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uMouse = gl.getUniformLocation(program, 'u_mouse');
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uAspect = gl.getUniformLocation(program, 'u_aspect');
    const uTexture = gl.getUniformLocation(program, 'u_texture');

    // Texture creation from offscreen 2D canvas
    const offscreen = document.createElement('canvas');
    const ctx = offscreen.getContext('2d');
    const texture = gl.createTexture();

    function renderTextTexture(w: number, h: number, dpr: number) {
      offscreen.width = Math.round(w * dpr);
      offscreen.height = Math.round(h * dpr);
      if (!ctx) return;

      ctx.clearRect(0, 0, offscreen.width, offscreen.height);
      ctx.save();
      ctx.scale(dpr, dpr);

      // Compute font size matching larger prominent scale
      const fontSize = Math.max(54, Math.min(110, window.innerWidth * 0.07));
      const font = `bold ${fontSize}px "Press Start 2P", monospace`;

      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const drawExtrudedText = (text: string, x: number, y: number, rotateDeg: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rotateDeg * Math.PI) / 180);

        // 3D chunky extrusion layers
        for (let i = 6; i >= 1; i--) {
          if (i === 6) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
          } else {
            ctx.fillStyle = '#d7e6f5';
          }
          ctx.fillText(text, i, i);
        }

        // Main text face
        ctx.fillStyle = '#93c5fd';
        ctx.fillText(text, 0, 0);

        // Text stroke
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.lineWidth = 2.5;
        ctx.strokeText(text, 0, 0);

        ctx.restore();
      };

      const centerX = w / 2;
      const centerY = h / 2;
      const gap = fontSize * 0.76;

      // Draw the portfolio display name.
      drawExtrudedText('IQBAL', centerX, centerY - gap, -8);
      drawExtrudedText('V.', centerX, centerY + gap, 8);

      ctx.restore();

      // Upload to WebGL texture
      gl!.bindTexture(gl!.TEXTURE_2D, texture);
      gl!.pixelStorei(gl!.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, offscreen);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MIN_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_MAG_FILTER, gl!.LINEAR);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_S, gl!.CLAMP_TO_EDGE);
      gl!.texParameteri(gl!.TEXTURE_2D, gl!.TEXTURE_WRAP_T, gl!.CLAMP_TO_EDGE);
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    function resize() {
      const rect = container!.getBoundingClientRect();
      width = rect.width || 560;
      height = rect.height || 380;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      canvas!.style.width = `${width}px`;
      canvas!.style.height = `${height}px`;

      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      renderTextTexture(width, height, dpr);
    }

    if (document.fonts) {
      document.fonts.ready.then(resize);
    }
    resize();
    window.addEventListener('resize', resize);

    // Mouse Interaction
    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let currMouseX = 0.5;
    let currMouseY = 0.5;
    let targetIntensity = 0;
    let currIntensity = 0;
    let isHovering = false;
    let lastX = 0;
    let lastY = 0;

    const onMove = (e: MouseEvent) => {
      const rect = container!.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      const speed = Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;

      targetMouseX = Math.max(0, Math.min(1, x));
      targetMouseY = Math.max(0, Math.min(1, y));
      isHovering = true;

      targetIntensity = Math.min(1.4, 0.7 + speed * 0.04);
    };

    const onEnter = (e: MouseEvent) => {
      const rect = container!.getBoundingClientRect();
      targetMouseX = (e.clientX - rect.left) / rect.width;
      targetMouseY = (e.clientY - rect.top) / rect.height;
      currMouseX = targetMouseX;
      currMouseY = targetMouseY;
      lastX = e.clientX;
      lastY = e.clientY;
      isHovering = true;
      targetIntensity = 0.8;
    };

    const onLeave = () => {
      isHovering = false;
      targetIntensity = 0;
    };

    container.addEventListener('mouseenter', onEnter);
    container.addEventListener('mousemove', onMove);
    container.addEventListener('mouseleave', onLeave);

    // Render loop
    let rafId: number;
    let time = 0;

    function render() {
      time += 0.018;

      currMouseX += (targetMouseX - currMouseX) * 0.16;
      currMouseY += (targetMouseY - currMouseY) * 0.16;

      if (isHovering) {
        targetIntensity += (0.55 - targetIntensity) * 0.05;
      }
      currIntensity += (targetIntensity - currIntensity) * 0.12;

      gl!.uniform2f(uMouse, currMouseX, currMouseY);
      gl!.uniform1f(uIntensity, currIntensity);
      gl!.uniform1f(uTime, time);
      gl!.uniform1f(uAspect, width / (height || 1));
      gl!.uniform1i(uTexture, 0);

      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(render);
    }

    rafId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      container.removeEventListener('mouseenter', onEnter);
      container.removeEventListener('mousemove', onMove);
      container.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      {/* Desktop Interactive WebGL Liquid Name */}
      <div
        ref={containerRef}
        className="wavy-logo-canvas-wrap desktop-only-fluid"
      >
        <canvas
          ref={canvasRef}
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Mobile Static Pure CSS 3D Typography (No WebGL / Animation) */}
      <div className="wavy-logo wavy-logo-static mobile-only-static">
        <span className="wavy-text top-word">IQBAL</span>
        <span className="wavy-text bottom-word">V.</span>
      </div>
    </>
  );
}
