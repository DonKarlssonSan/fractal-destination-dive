// WebGL2 Mandelbrot renderer. Uses float32 at shallow zooms and emulated
// double-float (df64) arithmetic when the view gets too deep for float32.
const VERT = `#version 300 es
in vec2 a_pos; void main(){ gl_Position = vec4(a_pos,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform vec4 u_center; uniform float u_scale;
uniform int u_iter; uniform bool u_deep; uniform vec3 u_pal; uniform float u_one;
uniform bool u_julia; uniform vec2 u_k;
out vec4 outColor;
// A uniform multiply is an optimization barrier: the compiler cannot assume
// u_one is 1 and algebraically erase the round-off correction terms.
float keep(float v){ return v*u_one; }
vec2 ds_add(vec2 a, vec2 b){
  float t1=keep(a.x+b.x); float e=keep(t1-a.x);
  float t2=keep(keep(keep(b.x-e)+keep(a.x-keep(t1-e)))+a.y+b.y);
  float h=keep(t1+t2); return vec2(h, keep(t2-keep(h-t1)));
}
vec2 ds_split(float a){
  // Keep 12 high mantissa bits. Unlike Dekker's arithmetic split, bit masking
  // survives fast-math shader optimizations on Metal, DirectX and mobile GPUs.
  float hi=uintBitsToFloat(floatBitsToUint(a)&0xFFFFF000u);
  return vec2(hi, keep(a-hi));
}
vec2 ds_mul(vec2 a, vec2 b){
  float c11=keep(a.x*b.x);
  vec2 as=ds_split(a.x); vec2 bs=ds_split(b.x);
  float a1=as.x; float a2=as.y; float b1=bs.x; float b2=bs.y;
  float c21=keep(a2*b2+keep(a2*b1+keep(a1*b2+keep(a1*b1-c11))));
  float c2=keep(a.x*b.y+a.y*b.x);
  float t1=keep(c11+c2); float e=keep(t1-c11);
  float t2=keep(a.y*b.y+keep(keep(c2-e)+keep(c11-keep(t1-e)))+c21);
  float h=keep(t1+t2); return vec2(h, keep(t2-keep(h-t1)));
}
void main(){
  vec2 p=(gl_FragCoord.xy-0.5*u_res)/(0.5*u_res.y)*u_scale;
  int n=0; float r2=0.;
  if(!u_deep){
    vec2 c=vec2(u_center.x+u_center.y, u_center.z+u_center.w)+p;
    vec2 z=vec2(0.);
    if(u_julia){ z=c; c=u_k; }
    for(int i=0;i<8000;i++){
      if(i>=u_iter) break;
      z=vec2(z.x*z.x-z.y*z.y, 2.*z.x*z.y)+c;
      r2=dot(z,z); n=i; if(r2>256.) break;
    }
  } else {
    vec2 cx=ds_add(u_center.xy, vec2(p.x,0.));
    vec2 cy=ds_add(u_center.zw, vec2(p.y,0.));
    vec2 zx=vec2(0.), zy=vec2(0.);
    if(u_julia){ zx=cx; zy=cy; cx=vec2(u_k.x,0.); cy=vec2(u_k.y,0.); }
    for(int i=0;i<8000;i++){
      if(i>=u_iter) break;
      vec2 x2=ds_mul(zx,zx); vec2 y2=ds_mul(zy,zy);
      r2=x2.x+y2.x; n=i; if(r2>256.) break;
      vec2 xy=ds_mul(zx,zy);
      zx=ds_add(ds_add(x2,-y2),cx);
      zy=ds_add(ds_add(xy,xy),cy);
    }
  }
  if(r2<=256.){ outColor=vec4(0.02,0.015,0.04,1.); return; }
  float nu=float(n)+1.-log2(log2(sqrt(r2)));
  float t=sqrt(nu)*0.18;
  vec3 col=0.5+0.5*cos(6.28318*(t+u_pal));
  col*=smoothstep(0.,6.,nu);
  outColor=vec4(pow(col,vec3(0.9)),1.);
}`;

export type View = { x: number; y: number; scale: number; iter: number; palette: [number, number, number]; julia?: [number, number] | undefined };

function split(v: number): [number, number] {
  const hi = Math.fround(v);
  return [hi, v - hi];
}

export function createRenderer(canvas: HTMLCanvasElement, preserve = false) {
  const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: preserve, antialias: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a_pos");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const U = { res: u("u_res"), center: u("u_center"), scale: u("u_scale"), iter: u("u_iter"), deep: u("u_deep"), pal: u("u_pal"), one: u("u_one"), julia: u("u_julia"), k: u("u_k") };

  return {
    render(v: View) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      const [xh, xl] = split(v.x);
      const [yh, yl] = split(v.y);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform4f(U.center, xh, xl, yh, yl);
      gl.uniform1f(U.scale, v.scale);
      gl.uniform1i(U.iter, v.iter);
      gl.uniform1i(U.deep, v.scale < 2e-5 ? 1 : 0);
      gl.uniform3f(U.pal, ...v.palette);
      gl.uniform1f(U.one, 1);
      gl.uniform1i(U.julia, v.julia ? 1 : 0);
      gl.uniform2f(U.k, v.julia?.[0] ?? 0, v.julia?.[1] ?? 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    /** Pass loseContext only for throwaway canvases: a lost context cannot be reacquired on the same canvas. */
    dispose(loseContext = false) {
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
      if (loseContext) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
