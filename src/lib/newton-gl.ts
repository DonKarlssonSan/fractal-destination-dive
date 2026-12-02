import { newtonColorThemes, type NewtonPoint } from "./newton";

const VERT = `#version 300 es
in vec2 a_pos; void main(){gl_Position=vec4(a_pos,0.,1.);}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform vec4 u_center; uniform float u_scale;
uniform float u_one; uniform bool u_deep; uniform int u_degree; uniform int u_iter;
uniform vec3 u_colors[8]; uniform vec2 u_roots[8]; out vec4 outColor;
float keep(float v){return v*u_one;}
vec2 ds_add(vec2 a,vec2 b){
 float t1=keep(a.x+b.x);float e=keep(t1-a.x);
 float t2=keep(keep(keep(b.x-e)+keep(a.x-keep(t1-e)))+a.y+b.y);
 float h=keep(t1+t2);return vec2(h,keep(t2-keep(h-t1)));
}
vec2 ds_split(float a){float hi=uintBitsToFloat(floatBitsToUint(a)&0xFFFFF000u);return vec2(hi,keep(a-hi));}
vec2 ds_mul(vec2 a,vec2 b){
 float c11=keep(a.x*b.x);vec2 aa=ds_split(a.x),bb=ds_split(b.x);
 float c21=keep(aa.y*bb.y+keep(aa.y*bb.x+keep(aa.x*bb.y+keep(aa.x*bb.x-c11))));
 float c2=keep(a.x*b.y+a.y*b.x);float t1=keep(c11+c2);float e=keep(t1-c11);
 float t2=keep(a.y*b.y+keep(keep(c2-e)+keep(c11-keep(t1-e)))+c21);
 float h=keep(t1+t2);return vec2(h,keep(t2-keep(h-t1)));
}
vec2 ds_div(vec2 a,vec2 b){float q=a.x/b.x;vec2 r=ds_add(a,-ds_mul(b,vec2(q,0.)));return ds_add(vec2(q,0.),vec2((r.x+r.y)/b.x,0.));}
vec2 cmul(vec2 a,vec2 b){return vec2(a.x*b.x-a.y*b.y,a.x*b.y+a.y*b.x);}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*u_res)/(.5*u_res.y)*u_scale;
 vec2 x=ds_add(u_center.xy,vec2(p.x,0.)),y=ds_add(u_center.zw,vec2(p.y,0.));
 vec2 z=vec2(u_center.x+u_center.y,u_center.z+u_center.w)+p;
 float d=float(u_degree);int n=0;bool converged=false;int rootIndex=0;
 for(int i=0;i<256;i++){
  if(i>=u_iter)break;
  float m=max(abs(z.x),abs(z.y));
  if(m<1e-14)break;
  if(m>1e5){
   if(u_deep){x=ds_div(ds_mul(x,vec2(d-1.,0.)),vec2(d,0.));y=ds_div(ds_mul(y,vec2(d-1.,0.)),vec2(d,0.));z=vec2(x.x+x.y,y.x+y.y);}
   else z*=((d-1.)/d);
   n=i+1;continue;
  }
  if(u_deep){
   // Normalized complex reciprocal avoids squaring huge world coordinates.
   vec2 nx=ds_div(x,vec2(m,0.)),ny=ds_div(y,vec2(m,0.));
   vec2 den=ds_add(ds_mul(nx,nx),ds_mul(ny,ny));
   vec2 rx=ds_div(ds_div(nx,den),vec2(m,0.)),ry=-ds_div(ds_div(ny,den),vec2(m,0.));
   vec2 px=vec2(1.,0.),py=vec2(0.);
   for(int k=0;k<7;k++){
    if(k>=u_degree-1)break;
    vec2 next=ds_add(ds_mul(px,rx),-ds_mul(py,ry));
    py=ds_add(ds_mul(px,ry),ds_mul(py,rx));px=next;
   }
   x=ds_div(ds_add(ds_mul(x,vec2(d-1.,0.)),px),vec2(d,0.));
   y=ds_div(ds_add(ds_mul(y,vec2(d-1.,0.)),py),vec2(d,0.));
   z=vec2(x.x+x.y,y.x+y.y);
  }else{
   vec2 q=z/m;vec2 reciprocal=vec2(q.x,-q.y)/(m*dot(q,q));vec2 power=vec2(1.,0.);
   for(int k=0;k<7;k++){if(k>=u_degree-1)break;power=cmul(power,reciprocal);}
   z=((d-1.)*z+power)/d;
  }
  n=i+1;
  // CPU-computed roots avoid GPU trigonometric approximation errors in the
  // convergence predicate, which otherwise leave whole non-real basins black.
  for(int k=0;k<8;k++){
   if(k>=u_degree)break;
   vec2 delta=z-u_roots[k];
   if(dot(delta,delta)<1e-10){converged=true;rootIndex=k;break;}
  }
  if(converged)break;
 }
 if(!converged){outColor=vec4(.015,.02,.025,1.);return;}
 vec3 color=u_colors[rootIndex];
 float light=.32+.68*exp(-.025*float(n));
 outColor=vec4(color*light,1.);
}`;

export type NewtonView = Pick<NewtonPoint, "x" | "y" | "degree" | "palette"> & { scale: number; iter: number };

export function createNewtonRenderer(canvas: HTMLCanvasElement, preserve = false) {
  const gl = canvas.getContext("webgl2", { antialias: false, preserveDrawingBuffer: preserve });
  if (!gl) return null;
  function shader(type: number, source: string) {
    if (!gl) throw new Error("WebGL2 unavailable");
    const s = gl.createShader(type);
    if (!s) throw new Error("Cannot create Newton shader");
    gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(s); gl.deleteShader(s);
      throw new Error(message ?? "Newton shader compilation failed");
    }
    return s;
  }
  const program = gl.createProgram();
  if (!program) return null;
  const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program); gl.deleteProgram(program);
    throw new Error(message ?? "Newton shader link failed");
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(program, "a_pos");
  gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const u = (name: string) => gl.getUniformLocation(program, name);
  const U = { res: u("u_res"), center: u("u_center"), scale: u("u_scale"), one: u("u_one"), deep: u("u_deep"), degree: u("u_degree"), iter: u("u_iter"), colors: u("u_colors[0]"), roots: u("u_roots[0]") };
  // Resolve global CSS colors once, outside the animation's hot path. Canvas
  // converts oklch tokens to the sRGB values used by WebGL output.
  const style = getComputedStyle(document.documentElement);
  const swatch = document.createElement("canvas");
  swatch.width = 1; swatch.height = 1;
  const ctx = swatch.getContext("2d", { willReadFrequently: true });
  if (!ctx) { gl.deleteBuffer(buffer); gl.deleteProgram(program); return null; }
  const themes = new Map<number, Float32Array>();
  for (const [degree, tokens] of Object.entries(newtonColorThemes)) {
    const colors = new Float32Array(24);
    tokens.forEach((token, index) => {
      ctx.fillStyle = style.getPropertyValue(`--newton-${token}`).trim();
      ctx.fillRect(0, 0, 1, 1);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      for (let channel = 0; channel < 3; channel++) colors[index * 3 + channel] = (pixel[channel] ?? 0) / 255;
    });
    themes.set(Number(degree), colors);
  }
  let lastDegree = 0;
  return {
    render(v: NewtonView) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      const xh = Math.fround(v.x), yh = Math.fround(v.y);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform4f(U.center, xh, v.x - xh, yh, v.y - yh);
      gl.uniform1f(U.scale, v.scale); gl.uniform1f(U.one, 1);
      gl.uniform1i(U.deep, v.scale < 2e-5 ? 1 : 0);
      gl.uniform1i(U.degree, v.degree); gl.uniform1i(U.iter, v.iter);
      if (lastDegree !== v.degree) {
        const roots = new Float32Array(16);
        for (let i = 0; i < v.degree; i++) {
          roots[2 * i] = Math.cos(2 * Math.PI * i / v.degree);
          roots[2 * i + 1] = Math.sin(2 * Math.PI * i / v.degree);
        }
        gl.uniform2fv(U.roots, roots); lastDegree = v.degree;
        const colors = themes.get(v.degree);
        if (colors) gl.uniform3fv(U.colors, colors);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose(loseContext = false) {
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
      if (loseContext) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}