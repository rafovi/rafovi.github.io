/**
 * Маленький WebGL-перехід між двома зображеннями: «хвиля» з шумом проходить
 * у напрямку гортання, стара картинка зсувається й тане, нова — наближається.
 * Без бібліотек (~3 КБ). Малює лише на запит — жодного постійного циклу.
 */

const VERT = `attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}`

const FRAG = `precision mediump float;
varying vec2 v;
uniform sampler2D u0,u1;
uniform float p,dir;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
void main(){
  vec2 uv=v;
  float s=dir>0.?1.-uv.x:uv.x;
  float nz=n(vec2(uv.x*2.5,uv.y*5.))*.65+n(uv*13.)*.35;
  float w=.28;
  float f=p*(1.+2.*w)-w;
  float m=1.-smoothstep(f-w,f+w,s+(nz-.5)*w*1.4);
  m=p<.001?0.:(p>.999?1.:m);
  float e=m*(1.-m)*4.;
  vec2 u0v=uv+vec2(-dir*(.05*e+.04*p),(nz-.5)*.03*e);
  vec2 u1v=.5+(uv-.5)*(.9+.1*p)+vec2(dir*(.06*e+.05*(1.-p)),(nz-.5)*.03*e);
  vec4 c0=texture2D(u0,clamp(u0v,0.,1.));
  vec4 c1=texture2D(u1,clamp(u1v,0.,1.));
  vec4 c=mix(c0,c1,m);
  c.rgb+=e*.045;
  gl_FragColor=c;
}`

export type GLFade = {
  /** Поточна (u0) і наступна (u1) картинки */
  set(from: HTMLImageElement, to: HTMLImageElement): void
  render(p: number, dir: number): void
  resize(): void
  destroy(): void
}

export function createGLFade(canvas: HTMLCanvasElement, onLost: () => void): GLFade | null {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT))
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

  const uP = gl.getUniformLocation(prog, 'p')
  const uDir = gl.getUniformLocation(prog, 'dir')
  gl.uniform1i(gl.getUniformLocation(prog, 'u0'), 0)
  gl.uniform1i(gl.getUniformLocation(prog, 'u1'), 1)
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)

  // текстури кешуємо: кожне зображення завантажується у відеопамʼять один раз
  const cache = new Map<string, WebGLTexture>()
  const tex = (img: HTMLImageElement) => {
    let t = cache.get(img.src)
    if (t) return t
    t = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    cache.set(img.src, t)
    return t
  }

  const lost = (e: Event) => {
    e.preventDefault()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    const w = Math.round(canvas.clientWidth * dpr)
    const h = Math.round(canvas.clientHeight * dpr)
    if (w && h && (canvas.width !== w || canvas.height !== h)) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
  }
  resize()

  let last = { p: 0, dir: 1 }
  const render = (p: number, dir: number) => {
    last = { p, dir }
    gl.uniform1f(uP, p)
    gl.uniform1f(uDir, dir)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  return {
    set(from, to) {
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex(from))
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, tex(to))
    },
    render,
    resize() {
      resize()
      render(last.p, last.dir)
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', lost)
      cache.forEach((t) => gl.deleteTexture(t))
      cache.clear()
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
      // контекст не «вбиваємо»: у dev React запускає ефект двічі на тому самому полотні
    },
  }
}
