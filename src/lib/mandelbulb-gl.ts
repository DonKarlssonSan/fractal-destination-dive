import { iterationsForZoom, type BulbVariant, type Camera } from "./mandelbulb";

const VERT = `#version 300 es
in vec2 a_pos; void main(){ gl_Position=vec4(a_pos,0.,1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 u_res; uniform vec3 u_pos,u_f,u_r,u_u; uniform float u_tan,u_power,u_phase;
uniform int u_julia, u_iter; uniform vec3 u_c, u_pal;
out vec4 o;
float trap;
float de(vec3 p){
  vec3 z=p; float dr=1.; float r=length(z); trap=1e9;
  vec3 c = u_julia==1 ? u_c : p;
  for(int i=0;i<40;i++){
    if(i>=u_iter) break;
    r=length(z); if(r>2.) break;
    float th=acos(clamp(z.z/max(r,1e-12),-1.,1.))*u_power;
    float ph=atan(z.y,z.x)*u_power+u_phase;
    dr=pow(r,u_power-1.)*u_power*dr+(u_julia==1?0.:1.);
    z=pow(r,u_power)*vec3(sin(th)*cos(ph),sin(th)*sin(ph),cos(th))+c;
    trap=min(trap,dot(z,z));
  }
  r=max(r,1e-12);
  return 0.5*log(r)*r/dr;
}
vec3 pal(float t){ return 0.5+0.5*cos(6.28318*(vec3(1.)*t+u_pal)); }
void main(){
  vec2 uv=(gl_FragCoord.xy-0.5*u_res)/(0.5*u_res.y);
  vec3 rd=normalize(u_f+(uv.x*u_r+uv.y*u_u)*u_tan);
  float pix=u_tan/(0.5*u_res.y);
  // float32 resolves world positions only to ~1e-7; never ask for finer than that
  const float FLOOR=6e-7;
  vec3 bg=mix(vec3(0.02,0.02,0.05),vec3(0.08,0.06,0.14),uv.y*0.5+0.5);
  // bounding sphere r=1.5
  float b=dot(u_pos,rd), cc=dot(u_pos,u_pos)-2.25, disc=b*b-cc;
  if(disc<0.){ o=vec4(bg,1.); return; }
  float t=max(0.,-b-sqrt(disc)), tEnd=-b+sqrt(disc);
  bool hit=false; int steps=0;
  for(int i=0;i<500;i++){
    float d=de(u_pos+rd*t);
    if(d<max(t*pix*0.5,FLOOR)){ hit=true; steps=i; break; }
    t+=d*0.9; if(t>tEnd) break;
  }
  if(!hit){ o=vec4(bg,1.); return; }
  vec3 p=u_pos+rd*t; float tr=trap;
  float e=max(t*pix,FLOOR*2.);
  vec3 n=normalize(vec3(de(p+vec3(e,0,0))-de(p-vec3(e,0,0)),de(p+vec3(0,e,0))-de(p-vec3(0,e,0)),de(p+vec3(0,0,e))-de(p-vec3(0,0,e))));
  vec3 L=normalize(vec3(0.6,0.4,0.8));
  float dif=max(dot(n,L),0.), ao=1.-float(steps)/500.;
  vec3 col=pal(0.3*log(tr+1e-6)+0.5);
  col*= (0.25+0.85*dif)*ao*ao;
  col+=0.25*pow(max(dot(reflect(rd,n),L),0.),24.);
  o=vec4(pow(col,vec3(0.4545)),1.);
}`;

export function createBulbRenderer(canvas: HTMLCanvasElement, preserve = false) {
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
  return {
    render(v: BulbVariant, cam: Camera) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u("u_res"), canvas.width, canvas.height);
      gl.uniform3f(u("u_pos"), ...cam.pos);
      gl.uniform3f(u("u_f"), ...cam.f);
      gl.uniform3f(u("u_r"), ...cam.r);
      gl.uniform3f(u("u_u"), ...cam.u);
      gl.uniform1f(u("u_tan"), cam.tan);
      gl.uniform1f(u("u_power"), v.power);
      gl.uniform1i(u("u_iter"), iterationsForZoom(0.5 / cam.tan));
      gl.uniform1f(u("u_phase"), v.phase);
      gl.uniform1i(u("u_julia"), v.julia ? 1 : 0);
      gl.uniform3f(u("u_c"), ...(v.julia ?? [0, 0, 0]));
      gl.uniform3f(u("u_pal"), ...v.palette);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose(loseContext = false) {
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
      if (loseContext) gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
