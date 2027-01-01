// 画面全体の仕上げ：明るい所のにじみ、太陽のまぶしさ、周辺を少し暗く。使えない端末ではそのまま描く
class Fx {
  constructor(r) {
    // 奥行きは24ビットで持つ（16ビットだと遠くがちらつき、ステンシル付きだと端末によって数倍重い）
    const gl = r.getContext(), d24 = f => f === 33189 ? 33190 : f, m1 = gl.renderbufferStorageMultisample && gl.renderbufferStorageMultisample.bind(gl), m0 = gl.renderbufferStorage.bind(gl); if (m1) { gl.renderbufferStorageMultisample = (t, n, f, w, h) => m1(t, n, d24(f), w, h); gl.renderbufferStorage = (t, f, w, h) => m0(t, d24(f), w, h); } this.ms = 4;
    this.r = r; this.on = r.capabilities.isWebGL2 && !!(r.extensions.get('EXT_color_buffer_float') || r.extensions.get('EXT_color_buffer_half_float')); this.sun = { x: 0, y: 0, k: 0 }; this.hurt = 0;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.q);
    const vs = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`, mk = (u, f, o) => new THREE.ShaderMaterial(Object.assign({ uniforms: u, vertexShader: vs, fragmentShader: 'precision highp float; varying vec2 v;' + f, depthTest: false, depthWrite: false, toneMapped: false }, o));
    this.down = mk({ t: { value: null }, p: { value: new THREE.Vector2() }, b: { value: 0 } }, `uniform sampler2D t; uniform vec2 p; uniform float b; vec3 g(vec2 o){ return min(texture2D(t,v+o*p).rgb,vec3(24.)); }
      void main(){ vec3 c=g(vec2(0.))*.25+(g(vec2(1.))+g(vec2(-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.)))*.125+(g(vec2(2.,0.))+g(vec2(-2.,0.))+g(vec2(0.,2.))+g(vec2(0.,-2.)))*.0625;
      if(b>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(b,b*2.4,l); c/=1.+l*.06; } gl_FragColor=vec4(c,1.); }`);
    this.up = mk({ t: { value: null }, p: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 p; void main(){ vec3 c=texture2D(t,v).rgb*.25; for(int i=0;i<4;i++){ vec2 o=i==0?vec2(1.):i==1?vec2(-1.):i==2?vec2(1.,-1.):vec2(-1.,1.); c+=texture2D(t,v+o*p).rgb*.1875; } gl_FragColor=vec4(c*.8,1.); }`, { transparent: true, blending: THREE.AdditiveBlending });
    this.fin = mk({ t: { value: null }, b: { value: null }, e: { value: 1 }, s: { value: new THREE.Vector4() }, sc: { value: C('#fff') }, a: { value: 1 }, sp: { value: 0 }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t,b; uniform float e,a,sp; uniform vec2 px; uniform vec4 s; uniform vec3 sc;
      vec3 rrt(vec3 x){ vec3 m=x*(x+.0245786)-.000090537; vec3 n=x*(.983729*x+.4329510)+.238081; return m/n; }
      vec3 aces(vec3 c){ c*=e/.6; c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=rrt(c); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
      void main(){ vec3 c=texture2D(t,v).rgb; vec2 rv=v-vec2(.5,.56);
      vec3 nb=min(texture2D(t,v+vec2(px.x,0.)).rgb,8.)+min(texture2D(t,v-vec2(px.x,0.)).rgb,8.)+min(texture2D(t,v+vec2(0.,px.y)).rgb,8.)+min(texture2D(t,v-vec2(0.,px.y)).rgb,8.); vec3 cm=min(c,8.); c+=clamp(cm-nb*.25,-.25*cm,.25*cm)*.55;
      if(sp>.02){ float w=smoothstep(.10,.62,length(rv*vec2(a,1.)))*sp; if(w>.01){ vec3 q=c; float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5); for(int i=1;i<8;i++) q+=min(texture2D(t,v-rv*w*(float(i)-j)*.017).rgb,12.); c=mix(c,q/8.,min(1.,w*1.6)); } }
      c+=texture2D(b,v).rgb*.16;
      if(s.z>0.){ vec2 st=(s.xy-v)*.085; vec2 q=v; float sh=0.; float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5); q+=st*j; for(int i=0;i<10;i++){ q+=st; sh+=smoothstep(1.2,5.,max(texture2D(b,q).r*.35,0.))*(1.-float(i)*.08); } c+=sc*sh*.014*s.z*smoothstep(1.3,.1,length((v-s.xy)*vec2(a,1.))); }
      if(s.z>0.){ float vis=smoothstep(3.,8.,texture2D(t,s.xy).r)*s.z; vec2 d=(v-s.xy)*vec2(a,1.); float r=length(d); c+=sc*vis*(.05/(r*7.+.12)+.10*exp(-abs(d.y)*70.)*exp(-abs(d.x)*3.2));
        vec2 q=(v-.5)*vec2(a,1.), w=(s.xy-.5)*vec2(a,1.); for(int i=1;i<4;i++){ float k=float(i)*.42; float g=length(q+w*k); c+=vis*.028*mix(vec3(.4,.9,1.),vec3(1.,.6,.4),float(i)*.33)*smoothstep(.045*float(i)+.012,.045*float(i),g); } }
      vec2 z=v-.5; c*=1.-dot(z,z)*.42; c=aces(c); float lu=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(lu),c,1.1); c=mix(c,c*c*(3.-2.*c),.16); c=clamp(c+(vec3(-.006,.0,.012)*(1.-lu)+vec3(.012,.004,-.01)*lu),0.,1.); c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(.41666))-.055,step(.0031308,c)); 
      c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.; gl_FragColor=vec4(c,1.); }`);
  }
  size() { if (!this.on) return; const s = this.r.getDrawingBufferSize(new THREE.Vector2()), o = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }; this.free(); this.m = new THREE.WebGLRenderTarget(s.x, s.y, Object.assign({ samples: this.ms }, o)); this.b = []; for (let i = 0, w = s.x >> 2, h = s.y >> 2; i < 5; i++, w >>= 1, h >>= 1) this.b.push(new THREE.WebGLRenderTarget(Math.max(2, w), Math.max(2, h), Object.assign({ depthBuffer: false }, o))); }
  free() { if (this.m) { this.m.dispose(); this.b.forEach(b => b.dispose()); this.m = null; } }
  pass(m, dst) { this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.sc, this.cam); }
  render(scene, cam, sunC, glare) {
    const r = this.r; if (!this.on) { r.toneMapping = THREE.ACESFilmicToneMapping; r.setRenderTarget(null); r.render(scene, cam); return; }
    if (!this.m) this.size(); r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(this.m); r.render(scene, cam); r.autoClear = false;
    const d = this.down.uniforms; let src = this.m; this.b.forEach((b, i) => { d.t.value = src.texture; d.p.value.set(1 / src.width, 1 / src.height).multiplyScalar(i ? 1 : 1.6); d.b.value = i ? 0 : 1.15; this.pass(this.down, b); src = b; });
    const u = this.up.uniforms; for (let i = 4; i > 0; i--) { u.t.value = this.b[i].texture; u.p.value.set(1 / this.b[i].width, 1 / this.b[i].height); this.pass(this.up, this.b[i - 1]); }
    const f = this.fin.uniforms, p = new V3().copy(cam.position).addScaledVector(G.uSun.value, 1000).project(cam), dir = cam.getWorldDirection(new V3()).dot(G.uSun.value); f.t.value = this.m.texture; f.b.value = this.b[0].texture; f.e.value = r.toneMappingExposure; f.a.value = cam.aspect; f.sp.value = this.speed || 0; f.px.value.set(1 / this.m.width, 1 / this.m.height); f.sc.value.copy(G.uSunC.value); f.s.value.set(p.x / 2 + .5, p.y / 2 + .5, dir > 0 && Math.abs(p.x) < 1 && Math.abs(p.y) < 1 ? glare : 0, 0);
    this.pass(this.fin, null); r.autoClear = true;
  }
}
