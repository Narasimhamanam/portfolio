import { useEffect, useRef } from "react";

// A tube swept along a trefoil. The orthogonal frame follows its tangent.
const vertex = `#version 300 es
uniform float t;
out vec3 normal;
out vec3 pos;
vec3 curve(float a){
 float r=.52+.225*cos(3.*a);
 return vec3(r*cos(2.*a),r*sin(2.*a),.31*sin(3.*a));
}
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
 float a=float(gl_VertexID/64)*6.2831853/288.;
 float b=float(gl_VertexID%64)*6.2831853/64.;
 vec3 tangent=normalize(curve(a+.001)-curve(a-.001));
 vec3 u=normalize(cross(tangent,vec3(0,0,1)));
 normal=cos(b)*u+sin(b)*cross(tangent,u);
 pos=curve(a)+normal*(.19+.027*sin(3.*a+.5));
 mat2 tilt=spin(.31+.14*sin(t*.51));
 mat2 roll=spin(1.04+.15*cos(t*.46));
 mat2 turn=spin(-.27+.22*sin(t*.33));
 pos.yz=tilt*pos.yz; normal.yz=tilt*normal.yz;
 pos.xz=turn*pos.xz; normal.xz=turn*normal.xz;
 pos.xy=roll*pos.xy; normal.xy=roll*normal.xy;
 gl_Position=vec4(pos.xy,-pos.z,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec3 normal;
in vec3 pos;
uniform float t;
out vec4 color;
float shine(float v,float width){return exp(-abs(v)*width);}
vec3 studio(vec3 d){
 float band=d.y+.38*d.x+.24*sin(4.*d.z+t*.35)+pos.y*.24;
 vec3 tint=mix(vec3(.34,.24,.86),vec3(1.,.34,.12),smoothstep(-.55,.5,d.x+pos.x*.72));
 vec3 a=vec3(.035,.024,.074)+tint*(.14+.42*shine(band-.17,4.)+.59*shine(band+.47,6.));
 a+=vec3(1.,.84,.69)*(shine(band-.54,24.)+shine(band-.61,115.)+.53*shine(d.x+.68,22.));
 a+=vec3(.54,.79,1.)*(shine(band+.58,55.)+shine(d.z-.12,29.)*.64);
 a+=vec3(1.,.43,.16)*shine(d.x-.82,27.);
 return a;
}
void main(){
 vec3 n=normalize(normal),eye=vec3(0.,0.,-1.);
 float edge=pow(1.-abs(n.z),2.);
 vec3 ray=refract(eye,n,.686);
 vec3 transmitted=studio(ray*1.65+vec3(.0,.25,1.));
 vec3 reflected=studio(reflect(eye,n));
 vec3 c=mix(transmitted,reflected,.45+.52*edge);
 c+=vec3(.95,.88,1.)*(edge*.86+shine(n.z-.36,78.)*.33);
 c+=vec3(.88,.54,1.)*shine(ray.x+ray.y+.12,120.)*.4;
 c*=smoothstep(-.72,.36,pos.z)*.79+.49;
 color=vec4(c,1.);
}`;
function setup(canvas: HTMLCanvasElement, limited: boolean) {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    powerPreference: "low-power",
    failIfMajorPerformanceCaveat: limited,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) {
      gl.deleteProgram(program);
      return;
    }
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  let linked = false;
  let time: WebGLUniformLocation | null = null;
  // Reuse vertices across adjacent tube faces, including both closed seams.
  const indices = new Uint16Array(288 * 64 * 6);
  for (let i = 0; i < 288 * 64; i++) {
    const j = i % 64 === 63 ? i - 63 : i + 1;
    const next = (i + 64) % (288 * 64),
      other = (j + 64) % (288 * 64);
    indices.set([i, next, other, i, other, j], i * 6);
  }
  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return;
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

  return {
    draw(t: number) {
      if (!linked) {
        if (
          parallel &&
          !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)
        )
          return "pending";
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return "failed";
        linked = true;
        gl.useProgram(program);
        gl.enable(gl.DEPTH_TEST);
        time = gl.getUniformLocation(program, "t");
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(time, t);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
export function Prism({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const stopped = useRef(still);
  const refresh = useRef<() => void>();
  useEffect(() => {
    stopped.current = still;
    refresh.current?.();
  }, [still]);
  useEffect(() => {
    const canvas = ref.current!;
    const limited =
      matchMedia("(pointer:coarse)").matches ||
      navigator.hardwareConcurrency <= 4;
    let renderer: ReturnType<typeof setup>;
    let frame = 0,
      last = 0,
      visible = true;
    function draw(now: number) {
      if (!renderer || !visible || document.hidden) return;
      if (!last || now - last >= 1000 / 30) {
        if (last) elapsed.current += Math.min(90, now - last) * 0.001;
        const status = renderer.draw(elapsed.current);
        if (status === "pending") {
          frame = requestAnimationFrame(draw);
          return;
        }
        if (status === "failed") {
          renderer.dispose();
          renderer = undefined;
          canvas.classList.remove("ready");
          return;
        }
        canvas.classList.add("ready");
        last = now;
      }
      if (!stopped.current && !limited) frame = requestAnimationFrame(draw);
    }
    function restart() {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(draw);
    }
    refresh.current = restart;
    function init() {
      canvas.width = canvas.height = Math.min(
        limited ? 480 : 1050,
        Math.round(canvas.clientWidth * devicePixelRatio),
      );
      renderer = setup(canvas, limited);
      restart();
    }
    function lost(e: Event) {
      e.preventDefault();
      cancelAnimationFrame(frame);
      renderer = undefined;
      canvas.classList.remove("ready");
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      restart();
    });
    io.observe(canvas);
    const resize = new ResizeObserver(() => {
      const size = Math.min(
        limited ? 480 : 1050,
        Math.round(canvas.clientWidth * devicePixelRatio),
      );
      if (size !== canvas.width) {
        canvas.width = canvas.height = size;
        restart();
      }
    });
    resize.observe(canvas);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", init);
    document.addEventListener("visibilitychange", restart);
    // Let the text and navigation paint before setting up the optional GPU layer.
    const start =
      window.requestIdleCallback?.(init, { timeout: 550 }) ??
      window.setTimeout(init, 100);
    return () => {
      refresh.current = undefined;
      if (window.cancelIdleCallback) window.cancelIdleCallback(start);
      else clearTimeout(start);
      cancelAnimationFrame(frame);
      io.disconnect();
      resize.disconnect();
      renderer?.dispose();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", init);
      document.removeEventListener("visibilitychange", restart);
    };
  }, []);
  return (
    <div className="sculpture" aria-hidden="true">
      <div className="orbit" />
      <canvas ref={ref} />
      <div className="fallback">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
