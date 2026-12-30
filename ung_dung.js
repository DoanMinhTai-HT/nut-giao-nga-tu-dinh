import * as T from 'three';
import {OrbitControls} from 'orbit';
const $ = s => document.querySelector(s), {min, max, abs, sin, cos, PI, hypot} = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), tron = (a, b, t) => a + (b - a) * t, V = (x, y, z) => new T.Vector3(x, y, z);
const HS = new URLSearchParams(location.hash.slice(1));
const bao = async (t, p) => { $('#tt').textContent = t; $('#tb').style.transform = `scaleX(${p})`; await new Promise(r => setTimeout(r, 30)); };

/* ================= mo hinh: giai nen va dung lai luoi ================= */
async function docMoHinh(id = '#mh') {
  const [tep, dai, p0, p1] = id != '#cq' ? NHE ? ['m2.dat', 1626496, .02, .15] : ['m1.dat', 4759372, .02, .15] : NHE ? ['canh_quan_nhe.bin.gz', 268493, .15, .18] : ['canh_quan.bin.gz', 800283, .15, .18], tl = await fetch(tep); if (!tl.ok) throw new Error('không tải được ' + tep);
  const doc = tl.body.getReader(), so = x => (x / 1e6).toFixed(1).replace('.', ','), manh = []; let co = 0; for (;;) { const { done, value } = await doc.read(); if (done) break; manh.push(value); co += value.length; const t = min(co, dai); $('#tt').textContent = `Đang tải mô hình, ${so(t)} trên ${so(dai)} MB`; $('#tb').style.transform = `scaleX(${p0 + (p1 - p0) * t / dai})`; }
  if (tep.endsWith('.dat')) {
    const goi = new Uint8Array(await new Blob(manh).arrayBuffer()), k = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.hostname + '|ntd-9f41c7'));
    try { manh.splice(0, manh.length, new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-CBC', iv: goi.subarray(0, 16) }, await crypto.subtle.importKey('raw', k, 'AES-CBC', false, ['decrypt']), goi.subarray(16)))); if (manh[0][0] != 31 || manh[0][1] != 139) throw 0; }
    catch { throw new Error('mô hình chỉ xem được tại trang gốc'); }
  }
  /* neu may chu da tu giai nen thi hai byte dau khong con la dau hieu gzip */
  const tho = new Blob(manh), nen = manh[0][0] == 31 && manh[0][1] == 139, b = new Uint8Array(await (nen ? new Response(tho.stream().pipeThrough(new DecompressionStream('gzip'))) : tho).arrayBuffer()), n = new DataView(b.buffer).getUint32(0, true);
  return [JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), b.subarray(4 + n)];
}
function luoi(h, B) {
  const n = h.nv, p = new Float32Array(n * 3), nn = new Int8Array(n * 4), mk = new Uint8Array(n * 4); let o = h.o;
  for (let j = 0; j < 3; j++, o += 2 * n) for (let i = 0, a = 0; i < n; i++) { a = (a + B[o + i] + (B[o + n + i] << 8)) & 65535; p[i * 3 + j] = h.lo[j] + a * h.sc[j]; }
  for (let j = 0; j < 3; j++, o += n) for (let i = 0, a = 0; i < n; i++) { a = (a + B[o + i]) & 255; nn[i * 4 + j] = a; }
  for (let i = 0; i < n; i++) mk[i * 4] = B[o + i]; o += n;
  for (let i = 0, a = 0; i < n; i++) { a = (a + B[o + i] + (B[o + n + i] << 8)) & 65535; mk[i * 4 + 2] = a & 255; mk[i * 4 + 3] = a >> 8; }
  const m = h.ni, ix = n < 65536 ? new Uint16Array(m) : new Uint32Array(m); o = h.i;
  for (let i = 0, a = 0; i < m; i++) { const z = B[o + i] | B[o + m + i] << 8 | B[o + 2 * m + i] << 16; a += (z >>> 1) ^ -(z & 1); ix[i] = a; }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(nn, 4, true)); g.setAttribute('mk', new T.BufferAttribute(mk, 4)); g.setIndex(new T.BufferAttribute(ix, 1)); return g;
}

/* ================= bang vat lieu ================= */
const LOAI = { khac: 0, betong: 1, nhua: 2, son: 3, thep: 4, dat: 5, la: 6, nen: 7, kinh: 8, bien: 9, denth: 10, viahe: 11, nuoc: 12, pho: 13 };
function xepLoai(t) {
  const k = (l, r, m = 0, h = 1) => [LOAI[l], r, m, h];
  if (/^Nuoc/.test(t)) return k('nuoc', .08); if (/^Nen pho/.test(t)) return k('pho', .95); if (/^(Nen dat)/.test(t)) return k('nen', .97); if (/^La |^Hoa /.test(t)) return k('la', .62); if (/^Dat|^Cat/.test(t)) return k('dat', .96);
  if (/^BT via he/.test(t)) return k('viahe', .86, 0, .8); if (/^(BTNC|BTN)/.test(t)) return k('nhua', .9, 0, 1.12); if (/^Son trang/.test(t)) return k('son', .62, 0, .86);
  if (/^(BT|Vua|Da )/.test(t)) return k('betong', .84, 0, .82); if (/^(Kinh den)/.test(t)) return k('kinh', .15); if (/^Den (do|vang|xanh)/.test(t)) return k('denth', .3);
  if (/^(Bien|Phan quang|Tru (do|trang)|Bang)/.test(t)) return k('bien', .45, 0, .92); if (/^(Thep|Nhom|Inox|Tam bien)/.test(t)) return k('thep', .46, .75, .95); if (/^Gang/.test(t)) return k('thep', .7, .5);
  return k('khac', .6);
}
function bangVL(vl) {
  const n = vl.length, d = new Float32Array(n * 8), c = new T.Color();
  vl.forEach(([t, r, g, b], i) => { const [l, nh, kl, he] = xepLoai(t); c.setRGB(r, g, b, T.SRGBColorSpace); if (/^Dat dap chon/.test(t)) c.setRGB(.05, .045, .038); if (l == LOAI.nhua) c.setRGB(.036, .037, .0385); d.set([c.r * he, c.g * he, c.b * he, l], i * 4); d.set([nh, kl, 0, 0], (n + i) * 4); });
  const x = new T.DataTexture(d, n, 2, T.RGBAFormat, T.FloatType); x.needsUpdate = true; return x;
}

/* ================= dung chung ================= */
if (window.CHAN) throw new Error('Trinh duyet khong du dieu kien, da bao cho nguoi xem');
const mayNho = innerWidth < 800 || navigator.maxTouchPoints > 2 && matchMedia('(pointer:coarse)').matches;
/* xoay ngang ngay trong trang: dung khi may khoa xoay hoac ung dung giu man hinh doc. KW, KH la be rong, be cao cua khung nhin sau khi xoay */
let XN = false, rW = innerWidth, rH = innerHeight; const KW = () => XN ? rH : rW, KH = () => XN ? rW : rH, nghi = () => new Promise(r => setTimeout(r)), ngang = () => KW() <= 950 && KH() < 500;
function xepKhung() { rW = innerWidth; rH = innerHeight; if (innerWidth > innerHeight) XN = false; const h = document.documentElement, b = document.body.style; h.classList.toggle('xn', XN); h.classList.toggle('ng', ngang()); h.classList.toggle('thap', ngang() && KH() < 350); b.width = XN ? innerHeight + 'px' : ''; b.height = XN ? innerWidth + 'px' : ''; b.transform = XN ? `translateX(${innerWidth}px) rotate(90deg)` : ''; const n = $('#bXn'); n.setAttribute('aria-label', XN ? 'Xoay dọc' : 'Xoay ngang'); n.title = XN ? 'Xoay dọc' : 'Xoay ngang'; }
async function xoay() {
  if (XN) { XN = false; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); return coKhung(); }
  try { await document.documentElement.requestFullscreen(); await screen.orientation.lock('landscape'); } catch { }
  await new Promise(r => setTimeout(r, 250)); XN = innerWidth < innerHeight; coKhung();
}
/* diem tren man hinh -> ti le trong mot o cua trang (0..1) */
const trongO = (e, v) => { const r = e.getBoundingClientRect(); return XN ? [(v.clientY - r.top) / r.height, (r.right - v.clientX) / r.width] : [(v.clientX - r.left) / r.width, (v.clientY - r.top) / r.height]; };
const NHE = HS.has('nang') ? false : mayNho || HS.has('nhe'), nho_ = { doc: k => { try { return localStorage.getItem(k); } catch { return null; } }, ghi: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { } } };
/* lan truoc mo do dang (trinh duyet tu tat vi thieu bo nho) thi lan nay dung muc nhe nhat */
const YEU = NHE && (HS.has('yeu') || nho_.doc('ntd-dangmo') == '1' || (navigator.deviceMemory || 8) <= 2); let giuCo = false; if (NHE) { nho_.ghi('ntd-dangmo', '1'); addEventListener('pagehide', () => giuCo || nho_.ghi('ntd-dangmo', null)); }
const cv = $('#c'), R = new T.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' }); R.toneMapping = NHE ? T.AgXToneMapping : T.NoToneMapping; if (NHE) R.outputColorSpace = T.LinearSRGBColorSpace;   /* mau cuoi da chinh trong vat lieu; de chung mot chuong trinh khi ve ra anh va ra man hinh */ R.shadowMap.enabled = !YEU; R.shadowMap.type = NHE ? T.PCFShadowMap : T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false;
cv.getBoundingClientRect = () => XN ? new DOMRect(0, 0, KW(), KH()) : Element.prototype.getBoundingClientRect.call(cv);
for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(k, e => { if (!XN || !e.isTrusted || e.target != cv) return; e.stopImmediatePropagation(); cv.dispatchEvent(new PointerEvent(k, { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, isPrimary: e.isPrimary, button: e.button, buttons: e.buttons, clientX: e.clientY, clientY: innerWidth - e.clientX })); }, true);
const S = new T.Scene(), cam = new T.PerspectiveCamera(38, 1.6, .4, 9000), dk = new OrbitControls(cam, cv);
const G = { t: { value: 0 }, sd: { value: V(0, 1, 0) }, sc: { value: new T.Color() }, dinh: { value: new T.Color() }, chan: { value: new T.Color() }, dat: { value: new T.Color() }, may: { value: .5 }, vl: { value: null }, dia: { value: 1 }, nung: { value: 0 } };
const NH = `float bam(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n)*(1./4294967295.);}
float nh(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(bam(i),bam(i+vec2(1,0)),f.x),mix(bam(i+vec2(0,1)),bam(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*nh(p);p=mat2(1.62,1.18,-1.18,1.62)*p+9.7;a*=.5;}return v/.9375;}
`;
/* mau troi theo huong, dung cho ca vom troi va lop suong xa */
const TROI = `uniform vec3 sd,sc,dinh,chan,dat;
vec3 troi(vec3 v){float h=max(v.y,0.),m=max(dot(v,sd),0.);vec3 c=mix(chan,dinh,pow(h,.42));c+=sc*(pow(m,6.)*.05+pow(m,48.)*.16+pow(m,600.)*.5)*(1.-h*.4);return v.y<0.?mix(chan,dat,smoothstep(0.,-.16,v.y)):c;}
`;

/* ================= ban dem, den duong, mua ================= */
const KD = NHE ? 2 : 3, DEN = []; Object.assign(G, { dem: { value: 0 }, mua: { value: 0 }, sang: { value: .6 }, lt: { value: null }, lo: { value: null }, mc: { value: null } });
/* mc: cao do mat cau theo ly trinh; che: mat cau chan duong tu den toi diem; denDuong: cong anh sang cua cac den gan nhat */
const DEM = `uniform float uD,uM,uGi;uniform highp sampler2D uLt,uLo,uMC;
float mcau(float x){return textureLod(uMC,vec2((x+305.)/610.,.5),0.).r;}
bool che(vec3 p,vec3 l){float x=mix(p.x,l.x,.4);if(x<-255.||x>262.)return false;float y=mcau(x)-.35,a=p.y-y,b=l.y-y;if(a*b>=0.)return false;return abs(mix(p.z,l.z,a/(a-b)))<8.8;}
vec3 denDuong(vec3 p,vec3 n,vec3 v,vec3 al,float rg,float kl){vec3 ra=vec3(0.);ivec2 o=ivec2(floor((p.xz+vec2(580.,320.))/10.));if(o.x<0||o.y<0||o.x>115||o.y>63)return ra;float a2=max(rg*rg,.004);a2*=a2;
for(int k=0;k<${KD};k++){vec4 q=texelFetch(uLo,ivec2(o.x*3+k,o.y),0);for(int j=0;j<4;j++){int i=int(q[j]);if(i<0)return ra;vec4 a=texelFetch(uLt,ivec2(i,0),0);vec3 d=a.xyz-p;float r2=dot(d,d),w=1.-r2/(a.w*a.w);if(w<=0.)continue;vec3 l=d*inversesqrt(r2);float nl=dot(n,l);if(nl<=0.||che(p,a.xyz))continue;
vec3 e=texelFetch(uLt,ivec2(i,1),0).rgb*(nl*w*w*smoothstep(0.,.5,l.y)/max(r2,2.));vec3 h=normalize(l+v);float nh=max(dot(n,h),0.),t=nh*nh*(a2-1.)+1.,f=.04+.96*pow(1.-max(dot(v,h),0.),5.);ra+=e*(al*(1.-kl)*.318+min(a2/(3.1416*t*t)*.25/max(.08,mix(nl,max(dot(n,v),0.),.5)),60.)*mix(vec3(f),al,kl));}}return ra;}
vec3 cuaSo(vec2 k){float a=bam(k),b=bam(k+vec2(17.,5.));return step(a,uGi)*mix(vec3(1.,.60,.26),vec3(.72,.86,1.),step(.62,b))*(.3+.9*fract(b*7.));}
/* vong nuoc loang khi giot mua roi */
vec2 giot(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5,r=vec2(0.);float a=bam(i),u=fract(t+a),s=floor(t+a);f-=(vec2(bam(i+s*3.),bam(i+s*5.+9.))-.5)*.5;float l=length(f),x=(l-u*.42)*34.;return f/(l+.01)*sin(x)*exp(-x*x*.12)*(1.-u);}
`;
/* bang den va luoi o 10 m: moi o giu toi da 12 den gan nhat */
function lapDen(doc) {
  const MAUD = [[1, .79, .53], [1, .79, .53], [1, .82, .58], [.95, .95, .88]], CUONG = [235, 250, 560, 150], TAM = [34, 34, 48, 27]; const L = JSON.parse($('#dn').textContent).map(([x, y, z, k]) => [x, y - .05, z, TAM[k], ...MAUD[k].map(c => c * CUONG[k])]); DEN.unshift(...L); const n = DEN.length, a = new Float32Array(n * 8); DEN.forEach((d, i) => { a.set(d.slice(0, 4), i * 4); a.set([...d.slice(4), 0], (n + i) * 4); });
  const bang = (d, w, h, f = T.RGBAFormat, t = T.FloatType) => { const x = new T.DataTexture(d, w, h, f, t); x.needsUpdate = true; return x; }; G.lt.value = bang(a, n, 2);
  const o = new Float32Array(116 * 3 * 4 * 64).fill(-1); if (!NHE) for (let j = 0; j < 64; j++) for (let i = 0; i < 116; i++) { const x = i * 10 - 580, z = j * 10 - 320, C = []; DEN.forEach((d, k) => { const l = hypot(d[0] - kep(d[0], x, x + 10), d[2] - kep(d[2], z, z + 10)); if (l < d[3]) C.push([(d[4] + d[5]) / (40 + l * l) * (1 - l / d[3]), k]); }); C.sort((a, b) => b[0] - a[0]); C.slice(0, KD * 4).forEach((c, k) => o[(j * 348 + i * 3) * 4 + k] = c[1]); } G.lo.value = bang(o, 348, 64);
  const m = bang(Uint16Array.from(doc, d => T.DataUtils.toHalfFloat(d[0] ?? 5)), 61, 1, T.RedFormat, T.HalfFloatType); m.minFilter = m.magFilter = T.LinearFilter; G.mc.value = m;
  /* quang sang quanh bong den */
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(DEN.flatMap(d => [d[0], d[1] - .1, d[2]]), 3)); g.setAttribute('m', new T.Float32BufferAttribute(DEN.flatMap(d => { const k = max(d[4], d[5], d[6]); return [d[4] / k, d[5] / k, d[6] / k, kep(Math.sqrt(k / 330), .55, 1.4)]; }), 4));
  hao = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uD: G.dem, uM: G.mua, c: { value: 1 } }, vertexShader: 'attribute vec4 m;uniform float c,uM;varying vec3 q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);float l=length(p.xyz);gl_Position=projectionMatrix*p;gl_Position.z-=1e-4*gl_Position.w;gl_PointSize=clamp(c*m.w*(1.5+uM)/l,3.,170.);q=m.rgb*(1.-smoothstep(420.,900.,l))*smoothstep(2.,14.,l);}', fragmentShader: 'uniform float uD,uM;varying vec3 q;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;float a=1.-r;gl_FragColor=vec4(q*uD*(pow(a,3.)*(.55+.35*uM)+pow(a,14.)*2.2),1.);}' })); hao.frustumCulled = false; hao.renderOrder = 5; hao.visible = false; S.add(hao);
  /* hat mua: vet nho quanh mat nguoi xem, khong roi duoi gam cau */
  const N = NHE ? 2600 : 11000, r = ngau(.29), p = new Float32Array(N * 6), e = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const q = [r(), r(), r()]; p.set(q, i * 6); p.set(q, i * 6 + 3); e[i * 2 + 1] = 1; } const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(p, 3)); h.setAttribute('e', new T.BufferAttribute(e, 1));
  mua = new T.LineSegments(h, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: G.t, uM: G.mua, uD: G.dem, uMC: G.mc, chan: G.chan }, vertexShader: 'attribute float e;uniform float t,uM;uniform highp sampler2D uMC;varying float a;void main(){vec3 B=vec3(34.,20.,34.),u=vec3(1.1,-11.,.6)*(.85+.3*fract(position.x*91.)),p=cameraPosition+(fract(position+(u*t-cameraPosition)/B)-.5)*B;float y=texture2D(uMC,vec2((p.x+305.)/610.,.5)).r;bool k=abs(p.z)<8.7&&p.y<y&&p.x>-255.&&p.x<262.;float l=length(p-cameraPosition);a=step(fract(position.z*57.),uM)*smoothstep(1.,4.,l)*(1.-smoothstep(11.,17.,l));p-=normalize(u)*e*(.3+.25*fract(position.y*37.));gl_Position=k?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'uniform vec3 chan;uniform float uD;varying float a;void main(){gl_FragColor=vec4(chan*1.25+vec3(.10,.09,.075)*uD,a*mix(.5,.34,uD));}' })); mua.frustumCulled = false; mua.renderOrder = 6; mua.visible = false; S.add(mua);
}
let hao = null, mua = null, muaD = 0, gioD = null, gioM = null, demT = 0;
/* den pha xe: vet sang tren mat duong, dung chung vi tri voi bong xe */
function denXe(tong) { const g = new T.PlaneGeometry(1, 1).rotateX(-PI / 2).translate(.5, 0, 0); const o = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uD: G.dem }, vertexShader: 'varying vec2 u;varying float f;void main(){vec3 a=instanceMatrix[0].xyz,c=instanceMatrix[3].xyz;float l=length(a),h=c.z>0.?1.:-1.;u=vec2(position.x,position.z*2.);if(l<.01){gl_Position=vec4(2.,2.,2.,1.);return;}a*=h/l;float w=length(instanceMatrix[2].xyz),d=l>3.?17.:10.;f=l>3.?1.:.55;vec3 p=c+a*(l*.5+position.x*d)+vec3(0.,0.,position.z*(w*1.1+position.x*4.));f*=1.-smoothstep(' + (NHE ? '190.,270.' : '380.,520.') + ',abs(p.x)-300.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_Position.z-=6e-5*gl_Position.w;}', fragmentShader: 'uniform float uD;varying vec2 u;varying float f;void main(){float a=smoothstep(0.,.12,u.x)*pow(max(1.-u.x,0.),1.6)*(1.-smoothstep(.35,1.,abs(u.y)));gl_FragColor=vec4(vec3(1.,.92,.78)*a*f*uD*.05,1.);}' }), tong); o.instanceMatrix = xeM.instanceMatrix; o.frustumCulled = false; o.renderOrder = 2; o.visible = false; S.add(o); return o; }
/* chuyen dan gio va mua */
const giam = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
function toiGio(h) { if (giam()) return datGio(h); gioD = h; gioM = null; } function datMua(m) { muaD = m ? 1 : 0; $('#bMua').setAttribute('aria-pressed', !!m); if (giam()) { G.mua.value = muaD; datGio(gio); } }
function chuyenTroi(dt) {
  if (hao) { if (!NHE) hao.material.uniforms.c.value = KH() * R.getPixelRatio(); hao.visible = G.dem.value > .01; mua.visible = G.mua.value > .01; if (xeD) xeD.visible = hao.visible && coXe; }
  if (gioD == null && G.mua.value == muaD) return; const a = G.mua.value; G.mua.value = a < muaD ? min(muaD, a + dt / 2.5) : max(muaD, a - dt / 2.5);
  if (gioD != null) { gioM ??= gio; const d = gioD - gioM, b = dt * max(1.2, abs(d) * 1.1); gioM = abs(d) < .03 ? gioD : gioM + Math.sign(d) * min(abs(d), b); }
  const xong = gioM == gioD && G.mua.value == muaD; if (++demT % 3 && !xong) return; datGio(gioM ?? gio); if (gioM == gioD) gioD = gioM = null;
}


/* ================= ban nhe cho dien thoai: vat lieu don gian, ve thang ra man hinh, bong do tinh mot lan ================= */
const trVl = new T.HemisphereLight('#fff', '#888', 1); if (NHE) S.add(trVl);   /* may tinh chi dung trong luc cho ban ve day du */
/* nhieu lam san thanh anh nho thay cho tinh toan tung diem; ten ham giu nguyen de dung chung ma troi */
function anhNhieu() { const n = 128, r = ngauN(), d = new Uint8Array(n * n * 4); for (let i = 0; i < d.length; i++) d[i] = r() * 256; const x = new T.DataTexture(d, n, n, T.RGBAFormat); x.wrapS = x.wrapT = T.RepeatWrapping; x.magFilter = T.LinearFilter; x.minFilter = T.LinearMipmapLinearFilter; x.generateMipmaps = true; x.needsUpdate = true; return x; }
function ngauN() { let a = 12345; return () => { a = Math.imul(a, 1664525) + 1013904223 | 0; return (a >>> 0) / 4294967296; }; }
G.uN = { value: anhNhieu() }; G.nen = { value: null };
/* anh sang den duong tinh san thanh ban do 2,5 m: rgb = mat dat, a = mat cau */
function banDoDen() {
  const w = 464, h = 256, d = new Uint16Array(w * h * 4), f = new Float32Array(w * h * 4), D = CK.H.doc, cau = x => { const t = kep((x + 300) / 10, 0, D.length - 1.001), i = t | 0; return x < -255 || x > 262 ? -99 : tron(D[i][0] ?? 5, D[i + 1][0] ?? 5, t - i); };
  for (const [lx, ly, lz, R0, r, g, b] of DEN) { const yc = cau(lx), tren = ly > yc && yc > 6.5 && abs(lz) < 9.6, i0 = max(0, (lx - R0 + 580) / 2.5 | 0), i1 = min(w - 1, (lx + R0 + 580) / 2.5 | 0), j0 = max(0, (lz - R0 + 320) / 2.5 | 0), j1 = min(h - 1, (lz + R0 + 320) / 2.5 | 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = i * 2.5 - 578.75, z = j * 2.5 - 318.75, o = (j * w + i) * 4, tc = abs(z) < 9 && x > -255 && x < 262, q = (y, m) => { const dy = max(ly - y, .8), r2 = (x - lx) ** 2 + (z - lz) ** 2 + dy * dy, k = 1 - r2 / (R0 * R0); return k > 0 ? dy / Math.sqrt(r2) * k * k / max(r2, 4) * m : 0; }; if (tc && yc > 6.5 && ly > yc) f[o + 3] += q(yc, (r + g) / 2); if (!(tc && tren)) { const k = q(5, 1); f[o] += r * k; f[o + 1] += g * k; f[o + 2] += b * k; } } }
  for (let i = 0; i < f.length; i++) d[i] = T.DataUtils.toHalfFloat(min(f[i], 60)); const x = new T.DataTexture(d, w, h, T.RGBAFormat, T.HalfFloatType); x.magFilter = x.minFilter = T.LinearFilter; x.needsUpdate = true; G.nen.value = x;
}
const NHN = `uniform sampler2D uN;float bam(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;n*=2246822519u;n^=n>>13;return float(n)*(1./4294967295.);}
float nh(vec2 p){return texture2D(uN,p/128.).x;}
float fb(vec2 p){return texture2D(uN,p/128.).x*.6+texture2D(uN,p/37.).y*.4;}
`;
function vatLieuNhe(haiMat, nha) {
  const m = new T.MeshLambertMaterial({ side: haiMat ? T.DoubleSide : T.FrontSide }); if (nha) m.defines = { NHA: 1 }; m.customProgramCacheKey = () => 'nhe' + !!nha + !!haiMat;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uVL: G.vl, sd: G.sd, sc: G.sc, chan: G.chan, uD: G.dem, uM: G.mua, uGi: G.sang, uMC: G.mc, uN: G.uN, uNen: G.nen });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform highp sampler2D uVL;varying vec3 vW,vWN;flat varying vec4 vC;
#ifdef NHA
attribute vec4 iC,iK;varying vec3 vLP,vLN;varying vec2 vU;flat varying vec4 vK;
#else
attribute vec4 mk;
#endif`).replace('#include <project_vertex>', `#include <project_vertex>
{vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
mat3 im=mat3(instanceMatrix);w=instanceMatrix*w;vec3 l2=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));n=im*(n/l2);
#endif
vW=w.xyz;vWN=n;
#ifdef NHA
vC=iC;vK=iK;vU=uv;vLN=objectNormal;vLP=position*sqrt(l2);
#else
int i=int(mk.x+.5);vC=texelFetch(uVL,ivec2(i,0),0);if(int(vC.a+.5)==3){gl_Position=projectionMatrix*viewMatrix*vec4(vW+vec3(0.,.02,0.),1.);gl_Position.z-=1.2e-4*gl_Position.w;}
#endif
}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW,vWN;flat varying vec4 vC;uniform vec3 sd,sc,chan;uniform float uD,uM,uGi;uniform highp sampler2D uMC;uniform sampler2D uNen;
#ifdef NHA
varying vec3 vLP,vLN;varying vec2 vU;flat varying vec4 vK;
#endif
${NHN}vec3 cuaSo(vec2 k){float a=bam(k),b=bam(k+vec2(17.,5.));return step(a,uGi)*mix(vec3(1.,.60,.26),vec3(.72,.86,1.),step(.62,b))*(.3+.9*fract(b*7.));}`)
      .replace('#include <color_fragment>', `int L=int(vC.a+.5);vec3 q3=abs(vWN);vec2 P=q3.y>max(q3.x,q3.z)?vW.xz:q3.x>q3.z?vW.zy:vW.xy;vec3 mau=vC.rgb,phat=vec3(0.);float up=step(max(q3.x,q3.z),q3.y),xa=length(vW-cameraPosition),gan=1.-smoothstep(25.,110.,xa);
float mc=textureLod(uMC,vec2((vW.x+305.)/610.,.5),0.).r,trongC=step(abs(vW.z),9.6)*step(-255.,vW.x)*step(vW.x,262.),tren=trongC*step(mc-1.3,vW.y),duoi=trongC*(1.-tren)*step(-119.,vW.x)*step(vW.x,122.),n1=fb(P*3.);
if(L==2){mau*=mix(.86,1.18,fb(P*vec2(.7,3.)))*(1.+gan*.5*(nh(P*220.)-.5));}
else if(L==7||L==13){float a=fb(P*.6);mau=L==7?mix(vec3(.085,.115,.04),vec3(.19,.17,.12),a):mau*mix(.75,1.15,a);}
else if(L==6||L==5){mau*=mix(.75,1.25,nh(vW.xz*9.));}
else if(L==11){vec2 o=abs(fract(P*.5)-.5)*2.;mau*=mix(.88,1.06,n1)*(1.-gan*.25*step(.975,max(o.x,o.y)));}
else if(L==8)phat=vec3(9.,8.,6.);
else if(L==10){bool doc=abs(vWN.x)>abs(vWN.z),xl=vC.g>vC.r*1.3,ro=vC.r>vC.g*2.5;float s=(doc?xl:ro)?1.:0.;mau*=mix(.22,1.,s);phat=vC.rgb*s*2.;}
#ifdef NHA
else if(L==20){float w=vK.x,h=vK.y,sd0=vK.z,tg=vK.w,fh=h/tg,fl=floor(min(vLP.y/fh,tg-.01)),v=vLP.y-fl*fh;
if(vLN.y>.5)mau=vec3(.29,.285,.27)*mix(.7,1.15,n1);
else if(abs(vLN.z)<.5){mau=mix(mau*.86,vec3(.36,.35,.33),step(.42,bam(vec2(sd0*911.,vLN.x+3.))))*mix(.88,1.04,n1);}
else{float u=vLP.x+w*.5;bool tr=vLN.z>.5;if(tr&&fl<.5&&w<12.){if(u>.16&&u<w-.16&&v<2.85){float x=bam(vec2(sd0*331.,2.));if(x<.48){mau=x<.16?vec3(.20,.26,.33):x<.3?vec3(.36,.36,.35):x<.4?vec3(.10,.22,.20):vec3(.42,.38,.30);}else{mau=vec3(.05,.048,.045);phat=cuaSo(vec2(sd0*613.,3.))*.9;}}}
else{float n=max(1.,floor((w-.5)/(w>9.?2.6:1.55))),cw=w/n,q=abs(fract(u/cw)-.5)*cw,rr=min(cw*.5-.2,.55)*(tr?1.:.7);if(q<rr&&v>.9&&v<2.5){mau=vec3(.05,.062,.075);phat=cuaSo(vec2(floor(u/cw)*3.+sd0*719.,fl*11.+vLN.z+sd0*57.));}}}
if(vLN.y<.5)mau*=mix(.74,1.,smoothstep(0.,1.2,vLP.y));}
else if(L==21){mau*=mix(.82,1.08,n1);}
else if(L==22){mau*=1.3;}
else if(L==23){mau*=mix(.55,1.25,nh(P*40.+vK.z*50.))*mix(.62,1.12,smoothstep(-.7,.8,vLN.y));}
else if(L==31){mau*=mix(.5,1.1,vU.x);}
else if(L==26){float u=vLP.x/vK.x;if(vLN.z>.5){float a=step(abs(u),.36)*step(abs(vLP.y-vK.y*.62),vK.y*.13)*step(.22,bam(floor(vec2(vLP.x*4.+50.,vK.z*90.))));mau=mix(mau,vec3(.8),a*gan);phat=mau*1.3*step(bam(vec2(vK.z*991.,6.)),uGi*1.2);}}
else if(L==30)phat=vec3(9.,5.6,2.6);
else if(L==28){float p=vU.x;if(p>6.5)mau=vec3(.03,.035,.05);else if(p>5.5)mau=vec3(bam(vec2(vK.z*991.,1.)),bam(vec2(vK.z*991.,2.)),bam(vec2(vK.z*991.,3.)))*.4+.08;else if(p>4.5)mau=vK.z<.5?vec3(.70,.71,.70):vK.z<.7?vec3(.10,.20,.36):vK.z<.85?vec3(.36,.30,.14):vec3(.30,.07,.05);else if(p>3.5){mau=vec3(.55,.02,.015);phat=vec3(3.4,.07,.04);}else if(p>2.5){mau=vec3(.85);phat=vec3(8.,7.4,6.2);}else if(p>1.5)mau=vec3(.05,.06,.07);else if(p>.5)mau=vec3(.018);}
#endif
else mau*=mix(.84,1.08,n1);
mau*=1.-uM*(1.-duoi)*mix(.15,L==2?.42:.3,up);diffuseColor.rgb=mau;`)
      .replace('#include <emissivemap_fragment>', `if(L==10)totalEmissiveRadiance+=phat;if(uD>0.){vec4 e=texture2D(uNen,(vW.xz+vec2(580.,320.))/vec2(1160.,640.));float hN=vW.y-5.;vec3 E=mix(e.rgb*(1.-smoothstep(5.,15.,hN)),e.a*vec3(1.05,.95,.72),tren);totalEmissiveRadiance+=uD*((L==10?vec3(0.):phat)+min(E,vec3(7.))*mau*mix(.13,.27,up)*(1.+uM*.5*up));}`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=1.-.5*duoi;')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
{float s=1.-exp(-xa*(.0002+.0006*uM));s=max(s,smoothstep(195.,285.,length(vec2(max(abs(vW.x)-300.,0.),vW.z))));float sang=uM*up*(1.-duoi)*(1.-uD)*pow(1.-abs(normalize(cameraPosition-vW).y),3.)*(L==2?.24:.1);gl_FragColor.rgb=mix(gl_FragColor.rgb,chan,clamp(max(s,sang),0.,1.));}`);
  };
  return m;
}
/* mau cuoi: ve thang ra man hinh nen chinh mau ngay trong vat lieu */
if (NHE) {
  T.ShaderChunk.colorspace_fragment = '{vec3 c=gl_FragColor.rgb;float g=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),g+(c-g)*1.16);c=sRGBTransferOETF(vec4(c,1.)).rgb;c=mix(c,c*c*(3.-2.*c),.24);gl_FragColor.rgb=c;}';
}
/* cac lop tu viet (troi, quang den, mua, bong xe...) cung phai qua chinh mau */
function hoanThienNhe() { S.traverse(o => { const m = o.material; if (!m?.isShaderMaterial || m.userData.xong) return; m.userData.xong = 1; const i = m.fragmentShader.lastIndexOf('}'); m.fragmentShader = m.fragmentShader.slice(0, i) + '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'; m.needsUpdate = true; }); }
/* ================= dien thoai: hai cach ve =================
   Dang xoay: ve canh vao anh vua phai co khu rang cua, roi phong ra man hinh kem lam net.
   Dung tay: canh dung yen ve mot lan o do net cao, lech nhau phan le diem anh 8 lan roi lay trung binh nen het rang cua; sau do moi khung chi dan anh do len va ve them xe, mua. Nhe hon ve lai ca canh nen vua net vua muot. */
const TINH = { n: 0, N: 8, le: 0 }, LECH = [[0, 0], [.25, -.42], [-.38, .12], [.12, .37], [-.13, -.19], [.44, .19], [-.44, -.38], [-.25, .44]]; let rtD, rtT, rtA;
const mPh = NHE && lop({ t: { value: null }, r: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 r;void main(){vec3 c=texture2D(t,v).rgb,a=texture2D(t,v+vec2(r.x,0.)).rgb,b=texture2D(t,v-vec2(r.x,0.)).rgb,d=texture2D(t,v+vec2(0.,r.y)).rgb,e=texture2D(t,v-vec2(0.,r.y)).rgb,n=min(c,min(min(a,b),min(d,e))),x=max(c,max(max(a,b),max(d,e)));gl_FragColor=vec4(clamp(c+(c*4.-a-b-d-e)*.2,n,x),1.);}');
const mGop = NHE && Object.assign(lop({ t: { value: null }, k: { value: 1 } }, 'uniform sampler2D t;uniform float k;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,k);}'), { transparent: true, blending: T.NormalBlending });
const mDan = NHE && Object.assign(lop({ t: { value: null }, d: { value: null } }, 'uniform sampler2D t;uniform highp sampler2D d;void main(){gl_FragColor=vec4(texture2D(t,v).rgb,1.);gl_FragDepth=textureLod(d,v,0.).x;}'), { depthTest: true, depthWrite: true, depthFunc: T.AlwaysDepth });
/* isXRRenderTarget: de three giu chinh mau phim khi ve vao anh, giong het luc ve thang ra man hinh */
function anhVe(w, h, o) { const x = new T.WebGLRenderTarget(w, h, o); x.isXRRenderTarget = true; x.texture.colorSpace = T.LinearSRGBColorSpace; return x; }
function coNhe() {
  const k = R.getPixelRatio(), W = max(2, KW() * k | 0), H = max(2, KH() * k | 0), p = min(k, YEU ? 1 : MUC[muc].px), w = max(2, KW() * p | 0), h = max(2, KH() * p | 0); TINH.n = 0; TINH.p = p; TINH.N = muc > 3 ? 6 : 8;
  if (rtD?.width != w || rtD?.height != h) { rtD?.dispose(); rtD = anhVe(w, h, { samples: 4 }); }
  if (rtA?.width != W || rtA?.height != H) { rtT?.depthTexture.dispose(); rtT?.dispose(); rtA?.dispose(); rtT = anhVe(W, H, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); rtT.depthTexture = new T.DepthTexture(W, H, T.UnsignedIntType); rtA = new T.WebGLRenderTarget(W, H, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); }
}
/* lop 0: canh dung yen, lop 1: xe, bong xe, den xe, quang den, mua */
function chiaLop() { for (const o of [...xe.map(x => x[0]), xeM, xeD, hao, mua]) o.layers.set(1); for (const o of S.children) if (o.isLight) o.layers.enableAll(); }
const veCanh = (t, l, px) => { if (RI.on) { if (l == 1) return; cam.layers.set(3); } else l == 2 ? cam.layers.enableAll() : cam.layers.set(l); hao.material.uniforms.c.value = KH() * px; R.setRenderTarget(t); R.render(S, cam); };
function veDong() { TINH.n = 0; veCanh(rtD, 2, TINH.p); mPh.uniforms.t.value = rtD.texture; mPh.uniforms.r.value.set(1 / rtD.width, 1 / rtD.height); ve(mPh, null); }
function veYen() {
  bong(); R.info.reset(); cam.updateMatrixWorld();
  if (TINH.n < TINH.N && !(TINH.le ^= 1)) {   /* xen ke: mot khung cho xe chay, mot khung ve them mot lan canh net */
    const [a, b] = LECH[TINH.n], w = KW(), h = KH(), k = R.getPixelRatio(), y = cao_.y, x = cao_.x; cam.setViewOffset(w, h, x + a / k, y + b / k, w, h); veCanh(rtT, 0, k); y || x ? cam.setViewOffset(w, h, x, y, w, h) : cam.clearViewOffset();
    TINH.n++; mGop.uniforms.t.value = rtT.texture; mGop.uniforms.k.value = 1 / TINH.n; const c = R.autoClear; R.autoClear = false; ve(mGop, rtA); R.autoClear = c; return;
  }
  if (TINH.n < 4) { const n = TINH.n; veDong(); TINH.n = n; return; }
  mDan.uniforms.t.value = rtA.texture; mDan.uniforms.d.value = rtT.depthTexture; ve(mDan, null); const c = R.autoClear; R.autoClear = false; veCanh(null, 1, R.getPixelRatio()); R.autoClear = c;
}


/* ================= vat lieu chung cho ca mo hinh ================= */
function vatLieu(haiMat, nha) {
  if (NHE) return vatLieuNhe(haiMat, nha);
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1, side: haiMat ? T.DoubleSide : T.FrontSide });
  if (nha) { m.defines.NHA = 1; m.customProgramCacheKey = () => 'nha' + haiMat; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uVL: G.vl, sd: G.sd, sc: G.sc, dinh: G.dinh, chan: G.chan, dat: G.dat, uT: G.t, uD: G.dem, uM: G.mua, uGi: G.sang, uLt: G.lt, uLo: G.lo, uMC: G.mc });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform highp sampler2D uVL;varying vec3 vW,vWN;flat varying vec4 vC;flat varying vec4 vD;
#ifdef NHA
attribute vec4 iC,iK;varying vec3 vLP,vLN;varying vec2 vU;flat varying vec4 vK;
#else
attribute vec4 mk;
#endif`).replace('#include <project_vertex>', `#include <project_vertex>
{vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
mat3 im=mat3(instanceMatrix);w=instanceMatrix*w;vec3 l2=vec3(dot(im[0],im[0]),dot(im[1],im[1]),dot(im[2],im[2]));n=im*(n/l2);
#endif
vW=w.xyz;vWN=n;
#ifdef NHA
vC=iC;vK=iK;vU=uv;vLN=objectNormal;vLP=position*sqrt(l2);float kd=iC.a;vD=vec4(kd==21.?.42:kd==25.?.5:kd==28.?.28:kd==23.?.66:.86,kd==25.?.7:kd==21.?.25:0.,0.,0.);
#else
int i=int(mk.x+.5);vC=texelFetch(uVL,ivec2(i,0),0);vD=texelFetch(uVL,ivec2(i,1),0);if(int(vC.a+.5)==3){gl_Position=projectionMatrix*viewMatrix*vec4(vW+vec3(0.,.008,0.),1.);gl_Position.z-=4e-5*gl_Position.w;}
#endif
}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vWN;flat varying vec4 vC;flat varying vec4 vD;uniform float uT;\n#ifdef NHA\nvarying vec3 vLP,vLN;varying vec2 vU;flat varying vec4 vK;\n#endif\n' + NH + TROI + DEM)
      .replace('#include <color_fragment>', `int L=int(vC.a+.5);vec3 aN=normalize(vWN),q3=abs(aN);vec2 P=q3.y>.6?vW.xz:q3.x>q3.z?vW.zy:vW.xy;float xa=length(vW-cameraPosition),fw=max(length(fwidth(P)),1e-4);
vec3 mau=vC.rgb,phat=vec3(0.);float gn=0.,doNh=vD.x,doKl=vD.y;vec2 nghi=vec2(0.);
#define GAN(f) (1.-smoothstep(.25,.9,fw*(f)))
if(L==1){float a=fb(P*.45),b=fb(P*vec2(2.3,.35)+4.),k=GAN(55.);mau*=mix(.86,1.09,a);if(q3.y<.5)mau*=mix(1.,mix(.80,1.03,smoothstep(.3,.62,b)),.65);mau*=1.+k*(.12*(nh(P*70.)-.5)-.22*smoothstep(.80,.9,nh(P*38.)));doNh+=.08*(a-.5);}
else if(L==11){float a=fb(P*.6);vec2 o=abs(fract(P/vec2(2.,2.))-.5)*2.;float r=smoothstep(1.-.012-fw,1.-.004,max(o.x,o.y))*GAN(2.);mau*=mix(.84,1.08,a)*(1.-.3*r)*(1.+GAN(60.)*.14*(nh(P*80.)-.5));}
else if(L==2){float a=fb(P*vec2(.05,.35)),k=GAN(60.),k2=GAN(160.);float z=abs(vW.z),vet=.5+.5*cos((z-1.9)*3.55);mau*=mix(.80,1.24,a)*mix(1.08,.90,vet*.7*step(z,17.));mau*=1.+k*.75*(nh(P*62.)-.45)+k2*.5*(nh(P*150.)-.5);doNh-=.10*vet+.06*a;float e=.004;if(k>0.){float c=nh(P*62.);nghi=k*.35*vec2(nh((P+vec2(e,0.))*62.)-c,nh((P+vec2(0.,e))*62.)-c)/.25;}}
else if(L==3){float a=nh(P*28.),k=GAN(28.);mau*=mix(.93,mix(.72,1.,smoothstep(.12,.5,a)),k);}
else if(L==4){mau*=mix(.9,1.06,fb(P*3.));doNh+=.14*(fb(P*5.)-.5);}
else if(L==5){mau*=mix(.7,1.25,fb(P*1.7))*(1.+GAN(30.)*.5*(nh(P*34.)-.5));}
else if(L==6){mau*=mix(.72,1.3,nh(vW.xz*2.1))*mix(.62,1.12,smoothstep(0.,1.,gl_FrontFacing?.75:.35));}
else if(L==7){float a=fb(P*.012),b=fb(P*.09+3.),c=fb(P*.7);vec3 co=mix(vec3(.055,.085,.028),vec3(.115,.145,.05),c),da=mix(vec3(.17,.155,.11),vec3(.23,.21,.16),c);mau=mix(co,da,.75*smoothstep(.50,.80,b*.55+a*.45))*mix(.8,1.15,b)*(1.+GAN(9.)*.4*(nh(P*11.)-.5)+GAN(40.)*.35*(nh(P*47.)-.5));}
else if(L==12){float t=uT*.25;nghi=vec2(nh(P*1.7+t)-.5,nh(P*1.7+9.-t)-.5)*.16*GAN(2.);mau*=mix(.8,1.2,fb(P*.05));}
else if(L==13){float a=fb(P*.08),b=fb(P*.9);mau*=mix(.72,1.18,a)*mix(.85,1.1,b)*(1.+GAN(40.)*.3*(nh(P*47.)-.5));}
#ifdef NHA
else if(L==20){float w=vK.x,h=vK.y,sd0=vK.z,tg=vK.w,fh=h/tg,fl=floor(min(vLP.y/fh,tg-.01)),v=vLP.y-fl*fh,ho=fb(P*.35);
if(vLN.y>.5){mau=vec3(.30,.295,.28)*mix(.62,1.15,fb(P*.5+sd0*40.));}
else{bool tr=vLN.z>.5,sau=vLN.z<-.5;if(!tr&&!sau){float x=bam(vec2(sd0*911.,vLN.x+3.));mau=mix(mau*.86,vec3(.36,.35,.33),step(.42,x));mau*=mix(1.,mix(.76,1.03,smoothstep(.25,.7,fb(P*vec2(1.1,.2)+sd0*9.))),.7);float c=floor(vLP.z/4.),u=vLP.z-c*4.-2.;if(x<.42){float g=max(step(v,.26),step(1.86,abs(u)));mau*=mix(1.,.88,g*GAN(3.));}else{mau*=1.-.10*step(.5,fract(sd0*37.+fl*.37));}if(sd0>.35&&c==floor((sd0-.68)*6.)&&abs(u-1.45)<.055){mau=vec3(.42,.43,.42);doNh=.5;}
if(bam(vec2(c+40.,fl*7.+sd0*77.))>.66&&abs(u)<.5&&v>.5&&v<=1.1)mau*=mix(1.,.80,smoothstep(.5,1.1,v)*(.5+.5*nh(vec2(u*9.,v*.7))));
if(bam(vec2(c+40.,fl*7.+sd0*77.))>.66&&abs(u)<.58&&v>1.02&&v<2.28)mau*=1.22;
if(bam(vec2(c+40.,fl*7.+sd0*77.))>.66&&abs(u)<.5&&v>1.1&&v<2.2){bool kh=abs(u)>.44||abs(u)<.025||v<1.16||v>2.14;mau=kh?vec3(.5):vec3(.035,.05,.06)*mix(1.5,.5,smoothstep(1.7,2.2,v));doNh=kh?.5:.1;if(!kh)phat=cuaSo(vec2(c+40.+sd0*811.,fl*7.+sd0*93.));}}
else{mau*=mix(.88,1.05,ho);float u=vLP.x+w*.5;if(tr&&fl<.5&&w<12.){float bt=.16,k=step(bt,u)*step(u,w-bt)*step(v,2.85);if(k>.5){float x=bam(vec2(sd0*331.,2.));if(x<.48){vec3 c=x<.16?vec3(.20,.26,.33):x<.3?vec3(.36,.36,.35):x<.4?vec3(.10,.22,.20):vec3(.42,.38,.30);mau=c*(1.-.35*GAN(9.)*smoothstep(.3,.5,abs(fract(v*9.)-.5)));doNh=.5;}
else if(x<.88){float q=abs(fract(u/((w-.32)/max(2.,floor(w/1.3))))-.5);mau=q>.46||v>2.45&&v<2.55?vec3(.5):vec3(.035,.042,.048);doNh=q>.46?.5:.1;if(q<=.46)phat=cuaSo(vec2(sd0*613.,3.))*1.3;}else{float g=bam(floor(vec2(u*7.,v*4.2))+floor(sd0*600.))*997.,k7=1.-GAN(5.);mau=v<.9?vec3(.05,.045,.04):mix(vec3(.05,.045,.042),vec3(.11,.095,.08)*mix(vec3(1.),mix(mix(vec3(bam(vec2(g,4.))),vec3(bam(vec2(g,1.)),bam(vec2(g,2.)),bam(vec2(g,3.))),.38)*1.25,vec3(.95,.85,.75),k7),.8),max(k7*.6,step(250.,g)*step(.16,fract(v*4.2))*step(.1,fract(u*7.))));doNh=.7;phat=(mau*5.+vec3(.10,.085,.06))*step(bam(vec2(sd0*431.,8.)),uGi*1.5);}}}
else{float n=max(1.,floor((w-.5)/(w>9.?2.6:1.55))),cw=w/n,q=abs(fract(u/cw)-.5)*cw,kd=bam(vec2(sd0*77.,5.)),b0=tr&&kd<.55?.12:.95,rr=min(cw*.5-.2,kd>.8?.72:.52);if(sau)rr*=.7;bool co=!sau||bam(vec2(floor(u/cw)+sd0*50.,fl))>.45;if(co&&q<rr+.09&&v>b0-.09&&v<2.64)mau=mix(mau,vec3(.80,.78,.73),.45);if(co&&q<rr&&v<=b0&&v>b0-.75)mau*=1.-.16*smoothstep(b0-.75,b0,v)*nh(vec2(u*8.,1.));if(q<rr&&v>b0&&v<2.55&&(!sau||bam(vec2(floor(u/cw)+sd0*50.,fl))>.45)){bool kh=q>rr-.06||q<.03||v>2.48||v<b0+.07||abs(v-2.05)<.025;float re=bam(vec2(floor(u/cw)*5.+sd0*331.,fl*3.));mau=kh?(kd>.4?vec3(.62):vec3(.10,.07,.05)):vec3(.035,.05,.062)*mix(.7,1.8,bam(floor(vec2(u/cw,fl))+sd0*30.));doNh=kh?.5:.09;if(!kh&&re>.62&&v>b0+.1)mau=mix(vec3(.42,.38,.31),vec3(.30,.36,.38),step(.8,re))*(.75+.25*sin(u*46.))*.55;mau*=mix(1.,.45,smoothstep(1.9,2.55,v));if(!kh)phat=cuaSo(vec2(floor(u/cw)*3.+sd0*719.,fl*11.+vLN.z+sd0*57.));}}
mau*=1.-.25*smoothstep(.09,0.,abs(v-.05))*step(.5,fl);}mau*=mix(.72,1.,smoothstep(0.,.9,vLP.y));}}
else if(L==21){float r=abs(fract((abs(vWN.y)>.3&&vK.x>0.?vLP.x*0.+vLP.z:vLP.z)*4.)-.5)*2.;mau*=1.-.28*GAN(4.)*smoothstep(.55,1.,r);float g=fb(vW.xz*.45+vK.z*20.);mau=mix(mau,vec3(.17,.085,.045),.55*smoothstep(.56,.78,g)*step(.35,vK.z));}
else if(L==22){float k=GAN(7.);if(k>.4&&abs(vLN.z)>.5&&vLP.y<.82&&abs(fract(vLP.x*7.)-.5)>.16)discard;mau*=mix(1.5,1.,k);}
else if(L==23){vec2 q=vU*2.-1.;float r=length(q),k=GAN(5.);vec2 c=vU*4.5+vK.z*7.;vec2 i=floor(c),f=fract(c)-.5;float a=bam(i)*6.28;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;if(r>.98||(k>.15&&length(f*vec2(1.,2.1))>.46))discard;mau*=mix(.55,1.35,bam(i+3.))*mix(.5,1.12,smoothstep(-.6,.9,vLN.y));}
else if(L==31){mau*=mix(.5,1.1,vU.x);}
else if(L==26){float u=vLP.x/vK.x;if(vLN.z>.5&&GAN(3.)>.2){float a=step(abs(u),.36)*step(abs(vLP.y-vK.y*.62),vK.y*.13)*step(.22,bam(floor(vec2(vLP.x*4.+50.,vK.z*90.)))),b=step(abs(u),.30)*step(abs(vLP.y-vK.y*.3),vK.y*.05);mau=mix(mau,vK.z>.5?vec3(.8):vec3(.75,.6,.12),max(a,b*.7));}doNh=.5;if(vLN.z>.5)phat=mau*1.5*step(bam(vec2(vK.z*991.,6.)),uGi*1.2);}
else if(L==30){phat=vec3(9.,5.6,2.6);}
else if(L==28){if(vK.w>0.&&bam(gl_FragCoord.xy)<vK.w)discard;float p=vU.x;if(p>6.5){mau=vec3(.03,.035,.05);doNh=.8;}else if(p>5.5){vec3 q=vec3(bam(vec2(vK.z*991.,1.)),bam(vec2(vK.z*991.,2.)),bam(vec2(vK.z*991.,3.)));mau=mix(vec3(dot(q,vec3(.333))),q,.6)*.55+.03;doNh=.8;}else if(p>4.5){mau=vK.z<.5?vec3(.70,.71,.70):vK.z<.7?vec3(.10,.20,.36):vK.z<.85?vec3(.36,.30,.14):vec3(.30,.07,.05);doNh=.5;}else if(p>3.5){mau=vec3(.55,.02,.015);phat=vec3(3.4,.07,.04);}else if(p>2.5){mau=vec3(.85);doNh=.15;phat=vec3(8.,7.4,6.2);}else if(p>1.5){mau=vec3(.014,.018,.022);doNh=.06;}else if(p>.5){mau=vec3(.018);doNh=.85;}}
else if(L==27){mau*=mix(.8,1.1,fb(P));doNh=.12;}
else{mau*=mix(.86,1.06,fb(P*.8));}
#endif
if(L==8)phat=vec3(13.,11.2,8.6);
if(L==10){bool doc=abs(vWN.x)>abs(vWN.z),xl=vC.g>vC.r*1.3,ro=vC.r>vC.g*2.5;float s=(doc?xl:ro)?1.:0.;phat=vec3(0.);mau*=mix(.22,1.,s);gn=s;}
if(uM>0.&&L!=12&&L!=6&&L!=23){float mc=mcau(vW.x),duoi=(1.-smoothstep(8.2,9.6,abs(vW.z)))*step(vW.y,mc-.8)*step(-118.,vW.x)*step(vW.x,122.),up=smoothstep(.55,.85,aN.y),u=uM*(1.-duoi);
bool nen=L==2||L==1||L==11||L==3||L==5||L==7||L==13;if(nen&&up>0.){float vg=smoothstep(.50,.72,fb(vW.xz*vec2(.16,.42)+3.)),k=u*up*(L==7||L==13||L==5?.55:1.);mau*=mix(1.,L==3?.85:.52,k);doNh=mix(doNh,mix(.30,.055,vg),k);nghi*=1.-k*mix(.6,1.,vg);float q=GAN(4.5);if(q>0.)nghi+=k*q*mix(.35,1.,vg)*.10*(giot(vW.xz*2.1,uT*1.3)+giot(vW.xz*3.3+7.,uT*1.7));}
else{mau*=1.-.22*u*(1.-.5*up);doNh=mix(doNh,doNh*.55,u*up);}}
diffuseColor.rgb=mau;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(doNh,.06,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=doKl;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
#ifdef NHA
if(L==23)normal=normalize(vNormal);
#endif
if(nghi!=vec2(0.)&&q3.y>.6)normal=normalize(normal-(viewMatrix*vec4(nghi.x,0.,nghi.y,0.)).xyz);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(L==10)totalEmissiveRadiance+=vC.rgb*gn*mix(1.1,3.2,uD);if(uD>0.){vec3 wn=normalize(vWN)*(gl_FrontFacing?1.:-1.);if(nghi!=vec2(0.)&&q3.y>.6)wn=normalize(wn-vec3(nghi.x,0.,nghi.y));if(L==23||L==31||L==6)wn=normalize(wn+vec3(0.,.8,0.));totalEmissiveRadiance+=uD*(phat+denDuong(vW,wn,normalize(cameraPosition-vW),mau,doNh,doKl));}if(L==6)totalEmissiveRadiance+=vC.rgb*sc*.05*max(sd.y,0.);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nif(uM>0.&&q3.y>.6)reflectedLight.indirectSpecular*=mix(1.,.42,uM);')
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
{vec3 v=vW-cameraPosition;float l=length(v);v/=l;float s=1.-exp(-l*(.00015+.0005*uM)*exp(-max(min(vW.y,cameraPosition.y)-6.,0.)*.004));s=max(s,smoothstep(700.,2300.,l));s=max(s,smoothstep(410.,575.,length(vec2(max(abs(vW.x)-300.,0.),vW.z))));gl_FragColor.rgb=mix(gl_FragColor.rgb,troi(normalize(vec3(v.x,max(v.y,.012),v.z))),clamp(s,0.,1.));}`);
  };
  m.userData.nhanh = [haiMat, nha]; return m;
}

/* ================= troi, may, nang ================= */
const troiM = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...G, uT: G.t }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader: (NHE ? NHN : NH) + TROI + `varying vec3 d;uniform float uT,may,dia,nung;void main(){vec3 v=normalize(d),c=troi(v);if(v.y>.01){vec2 p=v.xz/(v.y+.09)*.85+vec2(uT*.0022,uT*.0009);float w=fb(p*.8+3.),n=fb(p*1.35+w*1.1),k=smoothstep(1.-may,1.-may+.36,n)*smoothstep(.01,.16,v.y),l=fb(p*1.35+w*1.1+sd.xz*.13);vec3 s=mix(chan*.78+dinh*.12,chan*.62+sc*.24,clamp(.55+(n-l)*2.6,0.,1.));s+=sc*pow(max(dot(v,sd),0.),18.)*.18*(1.-k);c=mix(c,s,k*.86);}c+=dia*sc*smoothstep(.99985,.99994,dot(v,sd))*26.;if(nung>0.){c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),.8);if(v.y<0.)c=mix(c,vec3(dot(sc,vec3(.3,.6,.1)))*(.11+.30*max(sd.y,0.))*vec3(1.,.985,.94),smoothstep(0.,-.2,v.y));}gl_FragColor=vec4(c,1.);}` });
const vom = new T.Mesh(new T.SphereGeometry(500, 48, 24), troiM); vom.frustumCulled = false; vom.renderOrder = -1; S.add(vom);
const sMt = new T.Scene(), pm = NHE ? null : new T.PMREMGenerator(R); { const v = new T.Mesh(vom.geometry, troiM); v.frustumCulled = false; sMt.add(v); }
const nang = new T.DirectionalLight('#fff', 3); nang.castShadow = true; nang.shadow.mapSize.setScalar(NHE ? 3072 : mayNho ? 2048 : 4096); nang.shadow.bias = -.00012; nang.shadow.radius = 2.2; S.add(nang, nang.target);
const GOC = -151.02996724514205 * PI / 180, MAU = [[0, '#0a1020', '#262b3b', '#5f7396', .16, 2.1], [5, '#0a1020', '#262b3b', '#5f7396', .16, 2.1], [5.45, '#121a30', '#36384a', '#000000', 0, 1.35], [5.8, '#2c4168', '#8a7480', '#d9713a', .12, 1], [6.2, '#5f7fa6', '#e9b58d', '#ffb27a', 1.2, .8], [7.2, '#3f78b6', '#e6cfb4', '#ffd2a4', 2.7, .95], [8.8, '#2566ae', '#bdd2df', '#fff0e0', 3.9, 1.05], [12, '#1f5fac', '#b9d0e0', '#fff6e8', 3.7, .95], [15.4, '#2a69ae', '#c5d3d8', '#ffeed8', 3.8, 1.05], [16.9, '#4d7cae', '#ebc79c', '#ffc185', 2.5, .95], [17.8, '#55698f', '#e79a6c', '#ff9450', 1.1, .8], [18.2, '#2f4068', '#a8685a', '#e8692c', .15, .95], [18.6, '#151d36', '#463f50', '#000000', 0, 1.3], [19.2, '#0a1020', '#262b3b', '#5f7396', .16, 2.1], [24, '#0a1020', '#262b3b', '#5f7396', .16, 2.1]];
let gio = 8.6, mtRT = null;
function datGio(h) {
  gio = h; let i = 1; while (i < MAU.length - 1 && MAU[i][0] < h) i++; const a = MAU[i - 1], b = MAU[i], t = kep((h - a[0]) / (b[0] - a[0])), c = j => new T.Color(a[j]).lerp(new T.Color(b[j]), t);
  /* mat troi ngay xuan phan, vi do 10,86 do Bac; doi tu Dong-Bac sang truc ly trinh */
  const w = (h - 12) * PI / 12, la = 10.86 * PI / 180, e = -sin(w), n = -sin(la) * cos(w), u = cos(la) * cos(w), d = V(cos(GOC) * e + sin(GOC) * n, max(u, .045), sin(GOC) * e - cos(GOC) * n).normalize(), m = G.mua.value, D1 = c(1), D2 = c(2), D3 = c(3); if (h > 18.6 || h < 5.45) d.set(-.42, .72, -.55).normalize(); G.dem.value = max(kep((h - 17.9) / .5), kep((6.05 - h) / .5)); G.sang.value = h > 12 ? tron(.62, .16, kep((h - 20.5) / 3)) : .12; R.toneMappingExposure = mCh.uniforms.toneMappingExposure.value = tron(1.32, 2.1, G.dem.value);
  if (m > 0) { const x = new T.Color().setScalar(D2.r * .3 + D2.g * .55 + D2.b * .15); D1.lerp(x.clone().multiply(new T.Color(.30, .33, .375)), m * .94); D2.lerp(x.multiply(new T.Color(.50, .535, .57)), m * .94); D3.multiplyScalar(1 - .95 * m); } G.may.value = tron(.5, 1, m);
  G.sd.value.copy(d); G.dinh.value.copy(D1); G.chan.value.copy(D2); G.sc.value.copy(D3); G.dat.value.copy(D2).multiplyScalar(.34); nang.color.copy(c(3)); nang.intensity = tron(a[4], b[4], t) * 1.5 * (1 - .94 * m); S.environmentIntensity = tron(a[5], b[5], t) * 1.06;
  trVl.color.copy(D1).lerp(D2, .55); trVl.groundColor.copy(D2).lerp(D3, .12).multiplyScalar(.42); trVl.intensity = S.environmentIntensity * 2.9; if (NHE) G.dia.value = 1 - m; else { G.dia.value = 0; G.nung.value = 1; const r = pm.fromScene(sMt, 0, 1, 1200); G.dia.value = 1 - m; G.nung.value = 0; mtRT?.dispose(); mtRT = r; S.environment = r.texture; } bongCu = null; ban = 3;
  { const m = Math.round(h * 60); $('#hO').textContent = `${String(m / 60 | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }; $('#h').value = h; const N = h > 18.2 || h < 5.7; $('#bNgay').setAttribute('aria-pressed', !N); $('#bDem').setAttribute('aria-pressed', N);
}
/* bong do bam theo vung dang nhin, chot theo diem anh de mep bong khong rung */
let bongCu = null; const _a = V(0, 0, 0), _b = V(0, 0, 0), _c = V(0, 0, 0);
function bong() {
  if (NHE) { if (YEU || bongCu || gioD != null) return; bongCu = 1; const r = 215, c = nang.shadow.camera; nang.target.position.set(0, 6, 0); nang.position.set(0, 6, 0).addScaledVector(G.sd.value, 700); c.left = c.bottom = -r; c.right = c.top = r; c.near = 1; c.far = 1400; c.updateProjectionMatrix(); nang.shadow.normalBias = .3; nang.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true; return; }   /* dien thoai: ve bong mot lan, doi gio moi ve lai */
  const l = cam.position.distanceTo(dk.target), r = [28, 45, 75, 120, 190, 360].find(x => x > l * .62) || 360; cam.getWorldDirection(_a); const p = r > 300 ? V(0, 6, 0) : cam.position.clone().addScaledVector(_a, min(l, r * .8)); p.y = 6;
  if (r <= 300) { p.x = kep(p.x, -330, 330); p.z = kep(p.z, -90, 90); } _b.crossVectors(V(0, 1, 0), G.sd.value).normalize(); _c.crossVectors(G.sd.value, _b); const s = r / 8, u = Math.round(p.dot(_b) / s) * s, v = Math.round(p.dot(_c) / s) * s, w = Math.round(p.dot(G.sd.value) / s) * s, k = [r, u, v, w].join();
  if (k == bongCu) return; bongCu = k; p.set(0, 0, 0).addScaledVector(_b, u).addScaledVector(_c, v).addScaledVector(G.sd.value, w); nang.target.position.copy(p); nang.position.copy(p).addScaledVector(G.sd.value, 700); const q = nang.shadow.camera; q.left = q.bottom = -r; q.right = q.top = r; q.near = 1; q.far = 1400; q.updateProjectionMatrix(); nang.shadow.normalBias = r / nang.shadow.mapSize.x * 3.2; nang.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true;
}

/* ================= hau ky: che khuat moi truong, quang sang, anh mau phim ================= */
const fS = new T.Scene(), fC = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), fQ = new T.Mesh(new T.PlaneGeometry(2, 2)); fQ.frustumCulled = false; fS.add(fQ);
function lop(u, f) { return new T.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;\n' + f }); } const ve = (m, t) => { fQ.material = m; R.setRenderTarget(t); R.render(fS, fC); };
const mCK = lop({ d: { value: null }, pi: { value: new T.Matrix4() }, pr: { value: new T.Matrix4() }, r: { value: new T.Vector2() }, bm: { value: .9 } }, `uniform highp sampler2D d;uniform float bm;uniform mat4 pi,pr;uniform vec2 r;
vec3 vt(vec2 u){vec4 p=pi*vec4(vec3(u,textureLod(d,u,0.).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){if(textureLod(d,v,0.).x>=1.){gl_FragColor=vec4(1.);return;}vec3 p=vt(v),a=vt(v+vec2(r.x,0.))-p,b=p-vt(v-vec2(r.x,0.)),c=vt(v+vec2(0.,r.y))-p,e=p-vt(v-vec2(0.,r.y)),n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
float o=0.,bk=clamp(-p.z*.03,bm,5.),g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,mr=bk*pr[1][1]/-p.z*.5;for(int i=0;i<16;i++){float k=(float(i)+.5)/16.,t=g+float(i)*2.39996;vec2 q=v+vec2(cos(t)*r.x/r.y,sin(t))*mr*k*k;vec3 s=vt(q)-p;float l=length(s);o+=max(0.,dot(s,n)/(l+1e-3)-.08)*smoothstep(bk*1.5,bk*.25,l);}
gl_FragColor=vec4(mix(clamp(1.-o/16.*2.1,0.,1.),1.,smoothstep(350.,800.,-p.z)));}`);
const mXu = lop({ t: { value: null }, r: { value: new T.Vector2() }, k: { value: 0 } }, 'uniform sampler2D t;uniform vec2 r;uniform float k;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(textureLod(t,v+(vec2(i%2,i/2)*2.-1.)*r,0.).rgb,vec3(24.));if(k>0.){float l=max(s.r,max(s.g,s.b));s*=smoothstep(1.3,4.,l);}c+=s;}gl_FragColor=vec4(c*.25,1.);}');
const mLe = lop({ t: { value: null }, r: { value: new T.Vector2() } }, 'uniform sampler2D t;uniform vec2 r;void main(){vec3 c=texture2D(t,v).rgb*4.;for(int i=-1;i<2;i+=2){c+=2.*(textureLod(t,v+vec2(i,0)*r,0.).rgb+textureLod(t,v+vec2(0,i)*r,0.).rgb)+textureLod(t,v+vec2(i,i)*r,0.).rgb+textureLod(t,v+vec2(i,-i)*r,0.).rgb;}gl_FragColor=vec4(c/16.,1.);}'); Object.assign(mLe, { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor });
const mCh = lop({ t: { value: null }, a: { value: null }, b: { value: null }, d: { value: null }, ra: { value: new T.Vector2() }, r: { value: new T.Vector2() }, zz: { value: new T.Vector2() }, toneMappingExposure: { value: 1.32 } }, `uniform sampler2D t,a,b;uniform highp sampler2D d;uniform vec2 ra,r,zz;
#include <tonemapping_pars_fragment>
float xaz(vec2 u){float z=textureLod(d,u,0.).x*2.-1.;return 2.*zz.x*zz.y/(zz.y+zz.x-z*(zz.y-zz.x));}
void main(){float z=xaz(v),w=0.,o=0.;for(int i=0;i<16;i++){vec2 q=v+(vec2(i%4,i/4)-1.5)*ra;float k=max(0.,1.-abs(xaz(q)-z)/(z*.03+.03))+.001;o+=textureLod(a,q,0.).x*k;w+=k;}o/=w;vec3 c=texture2D(t,v).rgb;c*=mix(vec3(o),pow(vec3(o),vec3(.82,.93,1.)),.5);c+=texture2D(b,v).rgb*.045;vec2 q=(v-.5)*vec2(1.,.8);c*=1.-dot(q,q)*.36;c=AgXToneMapping(c);float g=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),g+(c-g)*1.16);c=mix(c*12.92,1.055*pow(max(c,vec3(.0031308)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.24);c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(c,1.);}`);
let rt, ao, bl = [], tiLe = 1, ban = 3, canVe = false;   /* canVe: khung ve vua bi doi co nen dang trong, phai ve lai truoc khi hien */
function coKhung() {
  canVe = true; xepKhung(); const w = KW(), h = KH(), k = NHE ? min(devicePixelRatio, YEU ? 1.6 : 2.25, Math.sqrt(2.2e6 / (w * h))) : min(devicePixelRatio, 1.6) * tiLe; R.setPixelRatio(k); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 56 : 38; cam.updateProjectionMatrix(); const x = max(2, w * k | 0), y = max(2, h * k | 0);
  ban = 3; if (NHE) return coNhe();
  rt?.depthTexture?.dispose(); rt?.dispose(); ao?.dispose(); bl.forEach(b => b.dispose()); rt = new T.WebGLRenderTarget(x, y, { type: T.HalfFloatType, samples: 4 }); rt.depthTexture = new T.DepthTexture(x, y, T.FloatType); ao = new T.WebGLRenderTarget(x >> 1, y >> 1, { depthBuffer: false }); bl = []; for (let i = 1; i < 7; i++) bl.push(new T.WebGLRenderTarget(max(2, x >> i), max(2, y >> i), { type: T.HalfFloatType, depthBuffer: false })); ban = 3;
}
/* man hinh hep: day tam hinh len phan khong bi bang che */
const cao_ = { day: 0, bang: 0, x: 0, y: 0 };
function lechHinh(dt) { const w = KW(), h = KH(), an = document.body.classList.contains('an'), m = RI.on ? RI.y : w > 860 || h < 500 || an ? 0 : min(h * .36, (cao_.day + cao_.bang) * .5 - 30), mx = RI.on ? RI.x : 0, gt = (m, y) => abs(m - y) < .6 ? m : y + (m - y) * min(1, dt * 7), y = gt(m, cao_.y), x = gt(mx, cao_.x), v = cam.view; if (y == cao_.y && x == cao_.x && (y || x ? v?.enabled && v.fullWidth == w && v.fullHeight == h && v.offsetX == x && v.offsetY == y : !v?.enabled)) return; cao_.y = y; cao_.x = x; y || x ? cam.setViewOffset(w, h, x, y, w, h) : cam.clearViewOffset(); ban = max(ban, 2); }
function veKhung() {
  canVe = false; bong(); R.info.reset(); cam.updateMatrixWorld(); if (NHE) return veDong(); R.setRenderTarget(rt); R.render(S, cam); let u = mCK.uniforms; u.d.value = rt.depthTexture; u.pi.value.copy(cam.projectionMatrixInverse); u.pr.value.copy(cam.projectionMatrix); u.r.value.set(1 / ao.width, 1 / ao.height); ve(mCK, ao);
  let q = rt; for (const b of bl) { mXu.uniforms.t.value = q.texture; mXu.uniforms.r.value.set(.5 / q.width, .5 / q.height); mXu.uniforms.k.value = q == rt ? 1 : 0; ve(mXu, b); q = b; } for (let i = bl.length - 1; i > 0; i--) { mLe.uniforms.t.value = bl[i].texture; mLe.uniforms.r.value.set(1 / bl[i].width, 1 / bl[i].height); const c = R.autoClear; R.autoClear = false; ve(mLe, bl[i - 1]); R.autoClear = c; }
  u = mCh.uniforms; u.t.value = rt.texture; u.a.value = ao.texture; u.b.value = bl[0].texture; u.d.value = rt.depthTexture; u.ra.value.set(1 / ao.width, 1 / ao.height); u.zz.value.set(cam.near, cam.far); ve(mCh, null);
}

/* ================= NOI DUNG CHU TREN TRANG: sua chu o day, dung lai trang bang xuat_trang.py =================
   So lieu lay tu thuyet minh thiet ke (Tap I trang 20-24) va mo hinh BIM. xem: [chu tren nut, ten cau kien khong dau trong mo hinh] */
const TM = [
  { doan: 'Cầu vượt đưa dòng xe đi thẳng trên Quốc lộ 1 qua phía trên ngã tư. Xe rẽ, xe quay đầu và xe trên đường Nguyễn Văn Quá, Nguyễn Thị Đặng đi bên dưới.',
    so: [['Chiều dài cầu', '239,2 m'], ['Bề rộng cầu', '17,5 m, hai nhánh'], ['Số nhịp', '6 nhịp'], ['Vận tốc thiết kế', '80 km/h']], xem: [],
    cuoi: 'Chủ đầu tư: Ban Quản lý dự án đầu tư xây dựng các công trình giao thông TP.HCM. Tư vấn thiết kế: Công ty TNHH Tư vấn thiết kế B.R.' },
  { doan: 'Hai đường ngang chui qua nhịp giữa trụ T2 và T3. Các đảo quanh chân trụ tách luồng xe và được trồng cây thấp, đèn tín hiệu điều khiển ngã tư.',
    so: [['Chiều cao thông xe', 'từ 4,75 m'], ['Bề ngang thông xe', '18 m'], ['Vận tốc trên đường ngang', '40 km/h']], xem: [['Trụ T3', 'Than tru T3'], ['Đèn tín hiệu', 'Tru den tin hieu elip nhom cao 4,2 m tay vuon 3 m'], ['Cây trong đảo', 'Tham cay trau ba vang']] },
  { doan: 'Phía Thủ Đức, đường lên cầu đắp cao dần giữa hai hàng tường chắn. Mặt tường ghép từ các tấm bê tông đúc sẵn, giữ bằng các dải neo nằm trong đất đắp. Đường song hành chạy sát hai bên.',
    so: [['Đoạn có tường chắn', 'khoảng 135 m'], ['Độ dốc lên cầu', '4%'], ['Đường song hành', 'rộng 8 đến 9 m']], xem: [['Tấm tường chắn', 'Tam tuong chan co cot loai A'], ['Gờ lan can', 'Go lan can duc san loai B1'], ['Trụ đèn', 'Tru den chieu sang 10 m, can chinh va nhanh phu']] },
  { doan: 'Mỗi nhịp có tám dầm Super T, chia đều cho hai nhánh cầu. Dầm bê tông dự ứng lực được đúc sẵn, đặt lên gối cao su trên xà mũ trụ, rồi đổ bản mặt cầu lên trên.',
    so: [['Dầm', 'dài 38,3 m, cao 1,75 m'], ['Khoảng cách dầm', '2,1 m'], ['Tổng số dầm', '48 dầm'], ['Thân trụ', '3 m × 1,5 m']], xem: [['Dầm Super T', 'Dam Super T 38,3 m loai DG2'], ['Xà mũ trụ', 'Xa mu tru T2 nhanh phai'], ['Thân trụ', 'Than tru T2'], ['Ống thoát nước', 'Ong PVC D200/190,2 doan L10']] },
  { doan: 'Mỗi nhánh có hai làn xe và dải an toàn ở hai mép. Cầu dài ra khi trời nóng và co lại khi trời lạnh, nên có khe co giãn ở hai mố và trụ T3.',
    so: [['Làn xe mỗi nhánh', '2 làn × 3,5 m'], ['Lớp phủ mặt cầu', 'bê tông nhựa 5 cm'], ['Trụ đèn', 'cách nhau 30 m'], ['Khe co giãn', '3 vị trí']], xem: [['Lớp phủ mặt cầu', 'Lop phu be tong nhua BTNC 12,5 day 5 cm'], ['Dải phân cách', 'Dai phan cach giua loai C1'], ['Trụ đèn', 'Tru den chieu sang 10 m tren cau, can chinh va nhanh phu'], ['Lan can', 'Thanh doc lan can D114/107']] },
  { doan: 'Góc nhìn từ đường Nguyễn Văn Quá vào ngã tư. Góc rẽ được mở rộng rồi nối êm vào mặt đường hiện hữu. Nhà hai bên đường là nhà minh họa.',
    so: [['Vận tốc thiết kế', '40 km/h'], ['Chiều cao thông xe', 'từ 4,75 m']], xem: [['Vạch đi bộ', 'Vach son 7.3 vach di bo qua duong'], ['Dầm biên', 'Dam Super T 38,3 m loai DG2a'], ['Đèn tín hiệu', 'Tru den tin hieu elip nhom cao 4,2 m tay vuon 3 m']] },
  { doan: 'Phía An Sương, cầu hạ dần xuống Quốc lộ 1. Mố M2 đỡ đầu cầu và chắn đất đường dẫn. Phần móng nằm dưới đất: mỗi nhánh của mố đứng trên năm cọc khoan nhồi.',
    so: [['Đoạn có tường chắn', 'khoảng 138 m'], ['Độ dốc xuống cầu', '4%'], ['Cọc khoan nhồi ở mố', 'đường kính 1,2 m'], ['Chiều dài cọc dự kiến', '46 m']], xem: [['Tấm tường chắn', 'Tam tuong chan co cot loai A'], ['Trụ đèn', 'Tru den chieu sang 10 m, can chinh va nhanh phu'], ['Vạch phân làn', 'Vach son 2.1 (dut) phan lan duong len cau']] },
  { doan: 'Nhìn thẳng xuống thấy hai nhánh cầu, đường song hành hai bên và ngã tư nằm gọn giữa trụ T2 và T3. Phố xá xung quanh dựng theo bản đồ đường thật trong 500 m.',
    so: [['Cả cầu và đường hai bên', 'rộng 38 đến 39 m'], ['Tải trọng thiết kế', 'HL-93'], ['Tuổi thọ thiết kế', '100 năm']], xem: [] }];
/* cong dung cua tung nhom cau kien: [cac ten nhom khong dau, cau giai thich] */
const CD = [
  [['Dam Super T'], 'Đỡ bản mặt cầu và truyền tải trọng xe xuống trụ, mố.'], [['Dam ngang'], 'Nối các dầm với nhau ở đầu nhịp để cùng chịu lực.'], [['Ban mat cau'], 'Mặt bê tông nằm trên dầm, nhận trực tiếp tải trọng xe.'],
  [['Ban lien tuc nhiet'], 'Nối mặt cầu của hai nhịp kề nhau để bớt khe hở, xe chạy êm hơn.'], [['Lop phu mat cau', 'Lop mat BTNC 12.5'], 'Lớp trên cùng cho xe chạy, tạo độ bằng phẳng và độ bám.'], [['Than tru'], 'Đỡ xà mũ và cả nhịp cầu, truyền lực xuống móng.'],
  [['Be tru', 'Be mo'], 'Khối móng nối thân trụ hoặc mố với các cọc bên dưới. Phần lớn nằm dưới đất.'], [['Xa mu tru'], 'Phần mở rộng trên đỉnh trụ để đặt gối và đầu dầm.'], [['U chong xo'], 'Giữ dầm không bị xô lệch khi có động đất hoặc lực ngang lớn.'], [['Da ke goi'], 'Khối đệm phẳng, đúng cao độ để đặt gối cầu.'],
  [['Goi cau'], 'Đệm cao su cho dầm co giãn, xoay nhẹ mà vẫn truyền lực xuống trụ.'], [['Than mo - tuong nguc', 'Tuong giua mo'], 'Đỡ đầu cầu và chắn đất của đường dẫn.'], [['Tuong canh mo', 'Tuong canh'], 'Giữ đất ở hai bên, không cho tràn ra ngoài.'], [['Tuong che'], 'Che khoảng hở ở đầu dầm.'],
  [['Go lan can do tai cho', 'Go lan can duc san', 'Go lan can', 'Go chan BTCT'], 'Khối bê tông ở mép đường, ngăn xe lao ra ngoài.'], [['Cot lan can thep', 'Thanh doc lan can'], 'Lan can thép trên gờ bê tông, tăng chiều cao bảo vệ.'], [['Dai phan cach giua', 'Tam chup dai phan cach'], 'Tách hai chiều xe chạy.'],
  [['Khe co gian', 'Khoi be tong khe co gian', 'Tam chup khe'], 'Cho mặt cầu dài ra, co lại theo nhiệt độ mà xe vẫn đi qua êm.'], [['Tam tuong co cot', 'Be tong bu cao do'], 'Mặt tường của đường đầu cầu, giữ khối đất đắp bên trong.'], [['Tuong chan BTCT', 'Tuong chan giua'], 'Giữ đất ở đoạn đường đầu cầu.'], [['Dat dap chon loc', 'Dat dap'], 'Đất đắp nâng cao nền.'],
  [['Ong thoat nuoc', 'Cut noi', 'Cut noi chu T', 'Quang treo', 'Dai giu ong'], 'Thuộc hệ thống dẫn nước mưa từ mặt cầu xuống dưới đường.'], [['Ho tieu nang', 'Ranh thoat nuoc'], 'Nhận nước từ ống đứng, làm chậm dòng chảy rồi dẫn đi.'], [['Gieng', 'Nap gieng', 'Khung luoi', 'Luoi thu', 'Luoi chan rac', 'Bo via gang', 'Nap dan', 'Nap dan ranh', 'Nap dan ho ga', 'Tam dan'], 'Thuộc hệ thống thu nước mặt đường và thoát nước ngầm.'],
  [['Tru den chieu sang', 'Den chieu sang', 'Hop noi dien'], 'Chiếu sáng mặt cầu và đường bên dưới.'], [['Den pha'], 'Chiếu sáng khoảng dưới gầm cầu.'], [['Tu dien', 'Mong tu dien'], 'Cấp điện và điều khiển đèn hoặc camera.'], [['Tru den tin hieu'], 'Điều khiển xe và người đi bộ qua ngã tư.'], [['Camera'], 'Quan sát giao thông tại nút.'],
  [['Bien bao', 'Tru bien bao'], 'Báo cấm, chỉ dẫn hoặc cảnh báo cho người lái xe.'], [['Vach son'], 'Phân làn, chỉ hướng và báo chỗ dừng, chỗ qua đường.'], [['Dinh phan quang', 'Tru deo phan quang'], 'Phản chiếu đèn xe để thấy rõ mép làn vào ban đêm.'], [['Thung giam chan', 'Ho lan'], 'Giảm lực va khi xe lạc tay lái.'], [['Bo via'], 'Viền phân cách mặt đường với vỉa hè hoặc đảo.'], [['Via he'], 'Lối dành cho người đi bộ.'], [['Cay xanh', 'Dat mau'], 'Mảng xanh trong đảo dưới gầm cầu.']];
const NHA_MH = 'Nhà xếp dọc theo đường và hẻm thật trên bản đồ. Hình dáng, màu sơn, biển hiệu và phần lớn vị trí nhà là minh họa, không phải nhà ngoài thực tế.';


/* ================= goc nhin va di chuyen ================= */
const W = (s, y, z) => V(s - 320, z, -y), GN = [['Toàn cảnh', 320, [142, -168, 128], [312, 4, 0]], ['Nút giao dưới cầu', 300, [258, -86, 62], [309, 2, 5]], ['Đầu cầu M1', 170, [92, -12.6, 17], [205, .5, 8]], ['Gầm cầu, tầm mắt', 240, [229, -18.1, 7.9], [283, 2.2, 9.7]], ['Trên cầu, tầm lái xe', 215, [206, -4.6, 14.1], [330, -4.7, 14]], ['Đường Nguyễn Văn Quá', 330, [331, 45, 11.5], [301, 0, 9]], ['Đầu cầu M2', 470, [560, 12.6, 16], [445, -.5, 7]], ['Nhìn từ trên', 320, [318, -30, 420], [320, 0, 5]]];
let vi = 0, bay = null; const em = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
function bayToi(p, q, s) { const l = cam.position.distanceTo(p); if (cam.aspect < 1 && p.y > 20) p = q.clone().add(p.clone().sub(q).multiplyScalar(1.12)); bay = { a: cam.position.clone(), b: p, c: dk.target.clone(), d: q, t: 0, s: s || kep(1.4 + l / 110, 1.6, 4.6), n: min(l * .13, 45) }; if (s === 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) bay.t = 1; }
function den(i, s) { boRieng(); vi = (i + GN.length) % GN.length; const g = GN[vi]; bayToi(W(...g[2]), W(...g[3]), s); $('#gTen').textContent = g[0]; $('#gSo').textContent = `Góc nhìn ${vi + 1} trên ${GN.length}`; document.querySelectorAll('#doc .moc').forEach((e, j) => e.setAttribute('aria-current', j == vi)); CK.chon ? boChon() : napTM(); }
Object.assign(dk, { enableDamping: true, dampingFactor: .07, maxPolarAngle: PI * .53, minDistance: 3, maxDistance: 900, zoomToCursor: true, ...(NHE ? { dampingFactor: .12 } : {}), rotateSpeed: .55, panSpeed: .8 }); dk.addEventListener('start', () => bay = null);
const phim = {}; addEventListener('keydown', e => { if (e.target.id == 'h') return; phim[e.code] = 1; if (e.code == 'KeyH') $('#bAn').click(); if (e.code == 'BracketRight') den(vi + 1); if (e.code == 'BracketLeft') den(vi - 1); }); addEventListener('keyup', e => phim[e.code] = 0); addEventListener('blur', () => { for (const k in phim) phim[k] = 0; });
function diChuyen(dt) {
  if (bay) { bay.t = min(1, bay.t + dt / bay.s); const k = em(bay.t); cam.position.lerpVectors(bay.a, bay.b, k); cam.position.y += sin(PI * k) * bay.n; dk.target.lerpVectors(bay.c, bay.d, k); cam.lookAt(dk.target); if (bay.t >= 1) bay = null; return true; } if (RI.on) { const b = RI.m.geometry.boundingBox, t = _a.copy(dk.target); b.clampPoint(t, t); const l = t.distanceTo(dk.target), m = RI.k * .5; if (l > m) dk.target.lerp(t, 1 - m / l); return dk.update(); }
  const f = (phim.KeyW || phim.ArrowUp || 0) - (phim.KeyS || phim.ArrowDown || 0), n = (phim.KeyD || phim.ArrowRight || 0) - (phim.KeyA || phim.ArrowLeft || 0), u = (phim.KeyE || 0) - (phim.KeyQ || 0);
  if (f || n || u) { cam.getWorldDirection(_a); _a.y = 0; _a.normalize(); const v = dt * kep(cam.position.y * .9, 6, 160); _b.set(-_a.z, 0, _a.x).multiplyScalar(n * v).addScaledVector(_a, f * v); _b.y = u * v * .6; cam.position.add(_b); dk.target.add(_b); }
  dk.target.y = kep(dk.target.y, 3, 60); dk.target.x = kep(dk.target.x, -420, 420); dk.target.z = kep(dk.target.z, -200, 200); const r = dk.update(); if (cam.position.y < 6.9) { cam.position.y = 6.9; cam.lookAt(dk.target); } return r || f || n || u;
}

/* ================= mat cat doc tuyen ================= */
const TRU = [['M1', 202.55], ['T1', 241.8], ['T2', 281.8], ['T3', 321.8], ['T4', 361.8], ['T5', 401.8], ['M2', 441.05]], X_ = s => (s - 20) / 600 * 1000, Y_ = z => 74 - (z - 4.5) * 4.6;
function matCat(D) {
  const e = $('#doc'); e.setAttribute('viewBox', '0 0 1000 92'); e.setAttribute('preserveAspectRatio', 'none'); const P = D.map(([a, b], i) => [20 + i * 10, a ?? 6, b ?? 6]), tr = P.map(p => `${X_(p[0])},${Y_(p[1])}`), du = P.map(p => `${X_(p[0])},${Y_(p[2])}`), z = s => { const i = kep((s - 20) / 10, 0, P.length - 1.001), j = i | 0; return [1, 2].map(k => tron(P[j][k], P[j + 1][k], i - j)); }, cau = P.filter(p => p[0] > 203 && p[0] < 441), c0 = [202.55, ...cau.map(p => p[0]), 441.05];
  let h = `<polygon points="${P.filter(p => p[0] <= 200).map(p => `${X_(p[0])},${Y_(p[1])}`).join(' ')} ${X_(202.55)},${Y_(z(202)[0])} ${X_(202.55)},${Y_(z(202)[1])} ${P.filter(p => p[0] <= 200).reverse().map(p => `${X_(p[0])},${Y_(p[2])}`).join(' ')}" fill="#b9b6ac"/><polygon points="${X_(441.05)},${Y_(z(441)[0])} ${P.filter(p => p[0] >= 450).map(p => `${X_(p[0])},${Y_(p[1])}`).join(' ')} ${P.filter(p => p[0] >= 450).reverse().map(p => `${X_(p[0])},${Y_(p[2])}`).join(' ')} ${X_(441.05)},${Y_(z(441)[1])}" fill="#b9b6ac"/>`;
  for (const [n, s] of TRU.slice(1, 6)) h += `<rect x="${X_(s) - 3}" y="${Y_(z(s)[0]) + 6}" width="6" height="${Y_(z(s)[1]) - Y_(z(s)[0]) - 6}" fill="#8f8d84"/>`;
  h += `<polygon points="${c0.map(s => `${X_(s)},${Y_(z(s)[0])}`).join(' ')} ${[...c0].reverse().map(s => `${X_(s)},${Y_(z(s)[0]) + 9}`).join(' ')}" fill="#14202b"/><polyline points="${du.join(' ')}" fill="none" stroke="#5b6872" stroke-width="2" vector-effect="non-scaling-stroke"/>`;
  e.innerHTML = h + '<g id="chu"></g><line id="toi" y1="0" y2="78" stroke="#0f4c9e" stroke-width="2" vector-effect="non-scaling-stroke"/>';
  /* chu va moc dat rieng de khong bi keo gian theo be ngang */
  const chu = () => { if (!e.clientWidth || !e.clientHeight) return; const k = 1000 / e.clientWidth, v = 92 / e.clientHeight, t = (x, y, s, c) => `<text class="${c}" text-anchor="middle" transform="translate(${x} ${y}) scale(${k} ${v})">${s}</text>`, hep = e.clientWidth < 520; $('#chu').innerHTML = TRU.filter((_, i) => !hep || i % 6 == 0 || i == 3).map(([n, s]) => t(X_(s), 90, n, 'tru')).join('') + (hep ? '' : [100, 540].map(s => t(X_(s), 90, 'Km0+' + s, '')).join('')) + GN.map((g, i) => `<g transform="translate(${X_(g[1])} ${[10, 30, 22, 26, 22, 10, 22, 10][i]}) scale(${k} ${v})"><circle class="moc" data-i="${i}" r="${hep ? 5 : 6}" cx="${[-26, 0, 0, 0, -8, 14, 0, 6][i]}" aria-current="${i == vi}" tabindex="0" role="button" aria-label="${g[0]}"><title>${g[0]}</title></circle></g>`).join(''); }; chu(); new ResizeObserver(chu).observe(e);
  const toi = s => { const p = cam.position.clone().sub(dk.target), q = W(s, 0, z(s)[0]); if (p.length() > 260) p.setLength(120); bayToi(q.clone().add(p), q); };
  e.addEventListener('click', v => { const i = v.target.dataset?.i; if (i != null) return den(+i); toi(kep(20 + trongO(e, v)[0] * 600, 20, 620)); }); e.addEventListener('keydown', v => { if (v.key == 'Enter' && v.target.dataset?.i) den(+v.target.dataset.i); });
}

/* ================= canh quan quanh cong trinh: nha, cay, cot dien, xe ================= */
const VL_NEN = [['BTNC hien huu', .3, .3, .3], ['BT hem', .56, .55, .52], ['BT via he', .7, .68, .64], ['BT dai phan cach', .72, .71, .68], ['Nuoc', .17, .22, .18], ['Da soi', .60, .58, .54], ['Nen dat', .5, .5, .45], ['Nen pho', .55, .53, .49], ['BT ke', .6, .59, .56], ['Son trang', .93, .93, .9]];
const mauT = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; }, ngau = s => { let a = Math.floor(s * 4294967295) >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const RIA = NHE ? 285 : 1e9, ngoai = (x, z) => hypot(max(abs(x) - 300, 0), z) > RIA;   /* dien thoai: chi dung nha, cay trong khoang 250 m, ria mo dan */
let coXe = false, hienTen = true, nhanDS = [], xe = [], xeM = null, xeD = null;
function gopHinh(ds) {   /* ds: [hinh, ma tran, phan] -> mot hinh, uv.x = ma phan (hoac giu uv) */
  const p = [], n = [], u = []; for (let [g, m, k] of ds) { g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); if (k == null && g.attributes.uv) u.push(...g.attributes.uv.array); else for (let i = 0; i < g.attributes.position.count; i++) u.push(k || 0, 0); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g;
}
const dat = (x, y, z, sx = 1, sy = 1, sz = 1, ry = 0, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz));
const hopD = new T.BoxGeometry(1, 1, 1).translate(0, .5, 0); if (NHE) { const a = [...hopD.index.array]; a.splice(18, 6); hopD.setIndex(a); }   /* bo mat day */
/* bo gom the hien: moi loai hinh mot danh sach, chia ba khoang theo ly trinh de cat bot phan ngoai khung */
class Bo {
  constructor(g, m, bong = true, ct = 0) { this.ct = ct; this.g = g; this.m = m; this.bong = bong; this.L = Array.from({ length: NHE ? 21 : 3 }, () => []); }
  them(x, y, z, th, sx, sy, sz, c, loai, k = [0, 0, 0, 0]) { this.L[NHE ? kep((x + 560) / 160 | 0, 0, 6) + 7 * (z < -60 ? 0 : z < 60 ? 1 : 2) : x < -240 ? 0 : x < 240 ? 1 : 2].push([x, y, z, th, sx, sy, sz, c, loai, k]); }
  xong() {
    let tg = 0; const M = new T.Matrix4(), nT = (this.g.index ? this.g.index.count : this.g.attributes.position.count) / 3;
    for (const L of this.L) { if (!L.length) continue; const g = new T.BufferGeometry(); for (const k in this.g.attributes) g.setAttribute(k, this.g.attributes[k]); if (this.g.index) g.setIndex(this.g.index); const a = new Float32Array(L.length * 4), b = new Float32Array(L.length * 4), o = new T.InstancedMesh(g, this.m, L.length);
      L.forEach(([x, y, z, th, sx, sy, sz, c, loai, k], i) => { const s = sin(th), q = cos(th); M.set(sx * q, 0, sz * s, x, 0, sy, 0, y, -sx * s, 0, sz * q, z, 0, 0, 0, 1); o.setMatrixAt(i, M); a.set([c[0], c[1], c[2], loai], i * 4); b.set(k, i * 4); });
      g.setAttribute('iC', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('iK', new T.InstancedBufferAttribute(b, 4)); o.castShadow = this.bong; o.receiveShadow = true; o.matrixAutoUpdate = false; o.computeBoundingSphere(); o.userData.ct = this.ct; S.add(o); tg += nT * L.length; }
    return tg;
  }
}
/* ---- hinh goc ---- */
function hinhMai() { const p = [[-.5, 0, .5], [.5, 0, .5], [0, 1, .5], [-.5, 0, -.5], [.5, 0, -.5], [0, 1, -.5]], f = [[0, 1, 2], [4, 3, 5], [1, 4, 5], [1, 5, 2], [3, 0, 2], [3, 2, 5]], g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(f.flat().flatMap(i => p[i]), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(36), 2)); g.computeVertexNormals(); return g; }
function hinhChop() { return new T.ConeGeometry(.7071, 1, 4, 1).rotateY(PI / 4).translate(0, .5, 0).toNonIndexed(); }
function hinhTan() {   /* tan la: nhieu mang la nho quanh cac cum cau, phap tuyen huong ra ngoai */
  const r = ngau(.37), p = [], n = [], u = [], q = new T.Quaternion(), d = V(0, 0, 0), C = [[0, .60, 0, .34], [.21, .50, .1, .26], [-.2, .52, .14, .25], [.03, .48, -.24, .26], [-.12, .76, -.06, .22], [.14, .74, .06, .2]];
  for (const [cx, cy, cz, R0] of C) for (let i = 0; i < 27; i++) { const y = r() * 1.75 - .75, a = r() * 6.283, h = Math.sqrt(max(0, 1 - y * y)); d.set(h * cos(a), y, h * sin(a)); const c = V(cx, cy, cz).addScaledVector(d, R0 * (.62 + .4 * r())); q.setFromUnitVectors(V(0, 0, 1), d.clone().add(V(r() - .5, r() - .2, r() - .5).multiplyScalar(1.1)).normalize()); const s = .085 + .06 * r(), e = V(s, 0, 0).applyQuaternion(q), f = V(0, s, 0).applyQuaternion(q), nn = c.clone().sub(V(0, .45, 0)).normalize().lerp(d, .5).normalize(); for (const [i1, j1] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { p.push(c.x + e.x * i1 + f.x * j1, c.y + e.y * i1 + f.y * j1, c.z + e.z * i1 + f.z * j1); n.push(nn.x, nn.y, nn.z); u.push(i1 * .5 + .5, j1 * .5 + .5); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g;
}
function hinhTanNhe(chiTiet) {   /* tan la cho dien thoai: vai cum khoi gan ghe, khong co lo thung nen ve nhanh */
  const r = ngau(.37), L = []; for (const [cx, cy, cz, R0] of [[0, .60, 0, .36], [.21, .50, .1, .27], [-.2, .52, .14, .27], [.03, .48, -.24, .27], [-.03, .78, 0, .25]]) { const g = new T.IcosahedronGeometry(R0 * (chiTiet ? 1 : 1.12), chiTiet), p = g.attributes.position, h = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(x => x.toFixed(3)).join(); if (!h.has(k)) h.set(k, .8 + .42 * r()); const s = h.get(k); p.setXYZ(i, p.getX(i) * s + cx, p.getY(i) * s * .9 + cy, p.getZ(i) * s + cz); } const n = g.attributes.normal; for (let i = 0; i < p.count; i++) { _a.set(p.getX(i) - cx, p.getY(i) - cy + .06, p.getZ(i) - cz).normalize(); n.setXYZ(i, _a.x, _a.y, _a.z); } L.push([g, null, null]); }
  return gopHinh(L);
}
function hinhDua() { const p = [], n = [], u = [], r = ngau(.71); for (let i = 0; i < 15; i++) { const a = i * 2.39996, up = .10 + .16 * r(), l = .34 + .06 * r(); let T0 = null; for (let k = 0; k <= 4; k++) { const t = k / 4, R1 = l * t, y = .86 + up * sin(t * 2.2) - .24 * t * t, w = .05 * sin(PI * min(1, t * .85 + .12)), c = [cos(a) * R1, y, sin(a) * R1], b = [-sin(a) * w, -w * .5, cos(a) * w], q = [[c[0] - b[0], c[1] + b[1], c[2] - b[2]], c, [c[0] + b[0], c[1] + b[1], c[2] + b[2]]]; if (T0) for (const s of [0, 1]) for (const [A, j] of [[T0, s], [q, s], [q, s + 1], [T0, s], [q, s + 1], [T0, s + 1]]) { p.push(...A[j]); n.push(cos(a) * .3, .95, sin(a) * .3); u.push(.4 + .6 * t, 0); } T0 = q; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g; }
const thanh = (a, b, r) => { const d = V(...b).sub(V(...a)), l = d.length(); return [new T.BoxGeometry(r, l, r), new T.Matrix4().compose(V(...a).addScaledVector(d, .5), new T.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1)), 0]; };
function hinhCot() { const L = [], w = y => y < 22 ? tron(2.6, .75, y / 22) : tron(.75, .4, (y - 22) / 12), Y = [0, 5, 9.5, 13.5, 17, 20, 22.5, 26, 29.5, 34]; for (let i = 0; i < Y.length - 1; i++) { const a = w(Y[i]), b = w(Y[i + 1]), y = Y[i], z = Y[i + 1], G4 = k => [[-1, -1], [1, -1], [1, 1], [-1, 1]][k % 4]; for (let k = 0; k < 4; k++) { const p = G4(k), q = G4(k + 1); L.push(thanh([p[0] * a, y, p[1] * a], [p[0] * b, z, p[1] * b], .2)); L.push(thanh([p[0] * a, y, p[1] * a], [q[0] * b, z, q[1] * b], .1)); } } for (const [y, l] of [[21.5, 6.4], [25.5, 5.4], [29.5, 4.6]]) for (const s of [-1, 1]) { for (const e of [-.5, .5]) L.push(thanh([0, y, e], [0, y, s * l], .13)); L.push(thanh([0, y + 1.8, 0], [0, y, s * l], .12)); L.push(thanh([0, y, s * l], [0, y - 2.1, s * l], .22)); } return gopHinh(L); }
/* ---- xe: uv.x = 0 son, 1 lop, 2 kinh, 3 den truoc, 4 den sau; dau xe huong +x ---- */
function khoiDoc(P, b, k) { const s = new T.Shape(P.map(q => new T.Vector2(...q))); return [new T.ExtrudeGeometry(s, { depth: b, bevelEnabled: false }).translate(0, 0, -b / 2), null, k]; }
const banh = (x, z, r, b = .22) => [new T.CylinderGeometry(r, r, b, NHE ? 8 : 12).rotateX(PI / 2), dat(x, r, z), 1], hk = (x, y, z, a, b, c, k) => [new T.BoxGeometry(a, b, c), dat(x, y, z), k];
const HX = {
  con: () => gopHinh([khoiDoc([[-2.15, .32], [2.15, .32], [2.2, .62], [2.05, .82], [1.05, .95], [-1.75, 1.0], [-2.2, .92]], 1.76, 0), khoiDoc([[1.12, .92], [.35, 1.40], [-1.15, 1.42], [-1.85, .96]], 1.5, 2), khoiDoc([[.32, 1.40], [.22, 1.46], [-1.05, 1.48], [-1.18, 1.41]], 1.46, 0), hk(-.42, 1.18, 0, .08, .5, 1.53, 0), ...[-1.35, 1.35].flatMap(x => [-.8, .8].map(z => banh(x, z, .33))), ...[-.62, .62].flatMap(z => [hk(2.14, .68, z, .1, .14, .34, 3), hk(-2.17, .78, z, .08, .16, .32, 4)])]),
  tai: () => gopHinh([khoiDoc([[2.0, .5], [3.9, .5], [3.9, 1.5], [3.65, 2.5], [2.0, 2.55]], 2.1, 0), khoiDoc([[3.92, 1.5], [3.69, 2.4], [2.9, 2.42], [2.9, 1.5]], 2.13, 2), hk(-1.05, 2.05, 0, 5.8, 2.5, 2.3, 5), hk(0, .72, 0, 7.4, .28, 1.1, 1), ...[2.9, -2.2, -3.2].flatMap(x => [-.95, .95].map(z => banh(x, z, .48, .3))), ...[-.8, .8].flatMap(z => [hk(3.9, .8, z, .08, .18, .3, 3), hk(-3.97, .85, z, .06, .16, .28, 4)])]),
  buyt: () => gopHinh([khoiDoc([[-5.6, .4], [5.6, .4], [5.7, 1.2], [5.5, 3.05], [-5.6, 3.05]], 2.5, 0), hk(-.2, 1.95, 0, 10.4, 1.05, 2.53, 2), khoiDoc([[5.73, 1.25], [5.56, 2.75], [5.4, 2.75], [5.5, 1.25]], 2.3, 2), ...[-4, -1.4, 1.4, 4].map(x => hk(x, 1.95, 0, .14, 1.06, 2.55, 0)), ...[3.7, -3.4].flatMap(x => [-1.12, 1.12].map(z => banh(x, z, .5, .3))), ...[-.95, .95].flatMap(z => [hk(5.66, .85, z, .08, .2, .35, 3), hk(-5.62, 1, z, .06, .3, .2, 4)])]),
  may: () => gopHinh([banh(.62, 0, .29, .1), banh(-.62, 0, .29, .1), khoiDoc([[-.85, .62], [-.35, .36], [.3, .36], [.42, .62], [.62, .98], [.5, 1.04], [.26, .62], [-.2, .68], [-.9, .80]], .24, 0), khoiDoc([[-.85, .76], [-.15, .68], [-.1, .78], [-.8, .87]], .25, 1), hk(.62, .62, 0, .4, .05, .13, 0), hk(.5, 1.06, 0, .08, .06, .62, 1), hk(.7, .86, 0, .08, .13, .14, 3), hk(-.82, .72, 0, .06, .08, .14, 4), [new T.CapsuleGeometry(.19, .3, NHE ? 2 : 3, NHE ? 6 : 10), dat(-.2, 1.13, 0, .8, 1, 1.1, 0, 0, -.12), 6], ...[-.14, .14].flatMap(z => [[new T.CapsuleGeometry(.085, .36, NHE ? 1 : 2, NHE ? 5 : 7), dat(0, .84, z, 1, 1, 1, 0, 0, PI / 2 - .1), 7], [new T.CapsuleGeometry(.065, .34, NHE ? 1 : 2, NHE ? 5 : 7), dat(.24, .55, z * 1.25, 1, 1, 1, 0, 0, .1), 7]]), ...[-.24, .24].map(z => [new T.CapsuleGeometry(.055, .5, NHE ? 1 : 2, NHE ? 5 : 7), dat(.12, 1.17, z, 1, 1, 1, 0, 0, 1.25), 6]), [new T.SphereGeometry(.075, 8, 6), dat(-.15, 1.5, 0), 5], [new T.SphereGeometry(.145, NHE ? 7 : 12, NHE ? 5 : 9), dat(-.14, 1.65, 0, 1.08, 1, 1), 0]])
};
async function canhQuan(Q, B, n0, matNen) {
  const mang = k => { const [o, n, t, c] = Q.mang[k], w = { i4: 4, u4: 4, f4: 4, u1: 1 }[t], u = new Uint8Array(n * w); for (let b = 0; b < w; b++) for (let i = 0; i < n; i++) u[i * w + b] = B[o + b * n + i]; const a = new { i4: Int32Array, u4: Uint32Array, f4: Float32Array, u1: Uint8Array }[t](u.buffer); if (!c) return a; const m = n / c; return Array.from({ length: m }, (_, i) => Array.from({ length: c }, (_, j) => a[j * m + i])); };
  let tg = 0; { const d = mang('v'), m = mang('m'), ix = mang('i'), n = m.length, p = new Float32Array(n * 3), k = new Uint8Array(n * 4); let a = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { a += d[j * n + i]; p[i * 3 + j] = a / 100; } for (let i = 0; i < n; i++) k[i * 4] = n0 + m[i]; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('mk', new T.BufferAttribute(k, 4)); g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals(); const o = new T.Mesh(g, matNen); o.receiveShadow = true; o.userData.g = 7; S.add(o); tg += ix.length / 3; }
  { const g = new T.PlaneGeometry(9000, 9000).rotateX(-PI / 2); g.setAttribute('mk', new T.BufferAttribute(new Uint8Array(16).map((_, i) => i % 4 ? 0 : n0 + 7), 4)); const o = new T.Mesh(g, matNen); o.position.y = 1.5; S.add(o); }
  const m = vatLieu(false, true), mL = vatLieu(true, true), hopB = new Bo(hopD, m), hopC = NHE ? new Bo(hopD, m, false, 1) : hopB, mai = new Bo(hinhMai(), m), chop = new Bo(hinhChop(), m), tru = new Bo(new T.CylinderGeometry(.5, .5, 1, 10).translate(0, .5, 0), m), lc = new Bo(hopD, mL, false, 1), bon = new Bo(new T.CylinderGeometry(.5, .5, 1, 10).rotateZ(PI / 2), m, false, 1), nhe = NHE;
  const SON = ['#efe6cf', '#f4efe2', '#e9dcae', '#f3e3b8', '#dfe6e6', '#cfdde2', '#e7d3c3', '#f0f0ec', '#dcd3bd', '#e8c9a4', '#d5dfcb', '#c9ccca', '#e5b99a', '#b9cfd8', '#f6f2e8'].map(mauT), TON = ['#8d979b', '#a7afb0', '#7b3f34', '#86503f', '#4d6a86', '#5b7f8f', '#5f7a63', '#b4b7b3', '#93877a'].map(mauT), HIEU = ['#b3261e', '#0f4c9e', '#1c7a43', '#e2a413', '#d85a1a', '#f3f1ea', '#22313c', '#a01f5b', '#0c7f8c'].map(mauT), XAM = mauT('#a9a69e'), TRANG = mauT('#e8e6df'), INOX = mauT('#c9ced1');
  let dn = 0; for (const [x, y, z, th, w, d, tang, loai, sd, kieu] of mang('nha')) {
    if (!(++dn % (nhe ? 400 : 1500))) await nghi(); if (ngoai(x, z)) continue; const r = ngau(sd), xa = hypot(max(abs(x) - 320, 0), z), gan = xa < (nhe ? 48 : 210), h = tang * (loai == 2 ? 3.8 : 3.45) + (tang == 1 ? .7 : .35), c = SON[r() * SON.length | 0], s = sin(th), q = cos(th), P = (u, v) => [x + u * q + v * s, z - u * s + v * q], o = (u, y0, v, a, b, e, mau, k = 24, kk) => { const [X, Z] = P(u, v); hopC.them(X, y + y0, Z, th, a, b, e, mau, k, kk); };
    hopB.them(x, y - .4, z, th, w, h + .4, d, c, 20, [w, h, sd, tang]); const ton = TON[r() * TON.length | 0];
    if (loai == 1) { mai.them(x, y + h, z, th, w + .3, .55 + w * .1, d + .5, ton, 21, [1, 0, r(), 0]); if (tang > 1 || kieu < 2) o(0, h - .1, d / 2 - .06, w, 1.25, .16, c); }
    else if (loai == 2) { mai.them(x, y + h, z, th, w + .8, 1 + w * .1, d + .8, r() < .5 ? TON[2] : ton, 21, [1, 0, r() * .5, 0]); }
    else { const pr = .55 + r() * .5; if (!nhe || xa < 160) o(0, h, d / 2 - .08, w, pr, .16, c); if (gan || r() < .5 && !nhe) { o(0, h, -d / 2 + .08, w, .5, .16, XAM); o(w / 2 - .07, h, 0, .14, .5, d, XAM); o(-w / 2 + .07, h, 0, .14, .5, d, XAM); } if (nhe && xa > 260) ; else if (r() < .62) { const b = min(d * .45, 3 + r() * 4), k = -d / 2 + b / 2 + .2; o(0, h, k, w * .9, 2.5, b, c, 24); o(0, h + 2.5, k, w * .97, .12, b + 1, ton, 21, [1, 0, r(), 0]); } else if (r() < .5) o(0, h + 2.3, -d * .12, w, .08, d * .62, ton, 21, [1, 0, r(), 0]); }
    if (gan && loai != 2) {
      if (loai == 0 && r() < .6) { const [X, Z] = P((r() - .5) * w * .4, -d / 2 + 1.6); bon.them(X, y + h + 3.3, Z, th, 1.7, 1.15, 1.15, INOX, 25); }
      const bc = r() < .72;
      /* nha sat duong nhin gan: vien tang, cot goc, o vang che cua va cuc nong may lanh */
      if (!nhe && kieu < 2 && abs(z) < 48) { const e = ngau(sd * .731 + .11), v2 = c.map(q => min(1, q * 1.12)), f = h / tang; for (const s of [-1, 1]) o(s * (w / 2 - .13), f, d / 2 + .05, .26, h - f, .16, v2); for (let k = 1; k < tang; k++) { const y0 = k * f; if (!bc) { o(0, y0 - .1, d / 2 + .06, w, .22, .2, v2); o(0, y0 + 2.68, d / 2 + .26, w * .8, .08, .56, v2); } if (e() < .5) o((e() - .5) * w * .5, y0 + 2.72, d / 2 + (bc ? .24 : .4), .86, .56, .34, TRANG); if (e() < .4) { const t = e() < .5 ? -1 : 1; o(t * (w / 2 + .19), y0 + .9, (e() - .3) * d * .5, .34, .56, .86, TRANG); } } }
      if (bc) for (let k = 1; k < tang; k++) { const y0 = k * h / tang; o(0, y0 - .14, d / 2 + .5, w * .98, .16, 1, c); const [X, Z] = P(0, d / 2 + .97); lc.them(X, y + y0, Z, th, w * .96, .95, .045, r() < .5 ? mauT('#454b50') : INOX, 22); }
      if (kieu < 2 && r() < .8) { const hb = .8 + r() * .7, bh = HIEU[r() * HIEU.length | 0], wb = w * .94; o(0, h / tang - .35, d / 2 + (bc && tang > 1 ? 1.06 : .12), wb, hb, .14, bh, 26, [wb, hb, r(), 0]); if (r() < .22 && tang > 2) o(w / 2 - .5, h / tang + 1, d / 2 + 1.1, .16, 3.2, .9, HIEU[r() * 9 | 0], 24); } else if (r() < .5) o(0, 2.95, d / 2 + .75, w * .96, .07, 1.5, ton, 21, [1, 0, r(), 0]);
    }
  }
  await nghi(); const HM = [XAM, TRANG, mauT('#9d3f2b'), mauT('#a4abae'), mauT('#8d979b'), mauT('#26323a'), mauT('#cfc9bd'), mauT('#efe3c0'), mauT('#5a3522'), mauT('#c0261d')];
  for (const [x, y, z, th, a, b, c, k] of mang('hop')) if (ngoai(x, z)) continue; else if (k >= 200) chop.them(x, y, z, th, a, b, c, HM[2], 24); else if (k >= 100) mai.them(x, y, z, th, a, b, c, HM[2], 21, [1, 0, .1, 0]); else hopB.them(x, y, z, th, a, b, c, HM[k], k == 3 ? 25 : 24);
  /* cay */
  const tan = new Bo(nhe ? hinhTanNhe(0) : hinhTan(), nhe ? m : mL), tanG = nhe ? new Bo(hinhTanNhe(1), m) : tan, dua = new Bo(hinhDua(), mL), than = new Bo(new T.CylinderGeometry(.5, .75, 1, 6).translate(0, .5, 0), m), LA = ['#4f7030', '#5d7d36', '#42652f', '#6b8a3e', '#55733a'].map(mauT), GO = mauT('#6f6253'); let nc = 0;
  for (const [x, y, z, h, k, sd] of mang('cay')) { if (ngoai(x, z)) continue; const xa = hypot(max(abs(x) - 320, 0), z), gh = nhe ? .2 : .42; if (xa > 170 && sd > gh || xa > (YEU ? 170 : nhe ? 400 : 480)) continue; const r = ngau(sd), a = r() * 6.28; nc++; if (k) { const H2 = h * 1.15; than.them(x, y - .2, z, a, .24, H2 * .88, .24, GO, 24); dua.them(x, y, z, a, H2 * .9, H2, H2 * .9, LA[r() * 5 | 0], 31, [0, 0, r(), 0]); } else { const w = h * (.95 + r() * .35); than.them(x, y - .2, z, a, .035 * h, h * .55, .035 * h, GO, 24); (xa < 40 ? tanG : tan).them(x, y, z, a, w, h, w, LA[r() * 5 | 0], 23, [0, 0, r(), 0]); } }
  await nghi();
  /* cot va day dien 220 kV */
  const cot = new Bo(hinhCot(), m), DS = []; for (const [x, y, z, th, h] of mang('cot')) if (!ngoai(x, z)) cot.them(x, y, z, th, h / 34, h / 34, h / 34, HM[3], 25);
  for (const [x0, z0, x1, z1, h] of Q.day) { const l = hypot(x1 - x0, z1 - z0), ux = -(z1 - z0) / l, uz = (x1 - x0) / l; for (const [yy, e] of [[19.4, 6.4], [23.4, 5.4], [27.4, 4.6], [34, 0]]) for (const s of e ? [-1, 1] : [0]) { let p = null; for (let i = 0; i <= 14; i++) { const t = i / 14, q = [tron(x0, x1, t) + ux * e * s * h / 34, 5 + yy * h / 34 - 4 * min(7, l * l / 9000) * t * (1 - t), tron(z0, z1, t) + uz * e * s * h / 34]; if (p) DS.push(...p, ...q); p = q; } } }
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(DS, 3)); const o = new T.LineSegments(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: new T.Color('#20262b') } }, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 w;uniform vec3 m;void main(){float d=length(vec2(max(abs(w.x)-300.,0.),w.z));gl_FragColor=vec4(m,.55*(1.-smoothstep(${NHE ? '190.,270.' : '380.,540.'},d))*(1.-smoothstep(300.,900.,length(w-cameraPosition))));}` })); S.add(o); }
  /* den pho minh hoa: cot nho doc cac hem va doan Quoc lo 1 ngoai pham vi du an */
  { const NH_ = mang('nha'), cao = (x, z) => { let y = 5, l = 1e9; for (const h of NH_) { const d = (h[0] - x) ** 2 + (h[2] - z) ** 2; if (d < l) { l = d; y = h[1]; } } return y; }, XT = mauT('#8b9196'), cotDen = (x, z, tx, tz, H2, w, R, c) => { const y = cao(x, z), a = Math.atan2(-tz, tx); tru.them(x, y - .2, z, 0, .13, H2 + .2, .13, XT, 25); hopB.them(x + tx * w / 2, y + H2 - .08, z + tz * w / 2, a, w, .07, .07, XT, 25); hopB.them(x + tx * w, y + H2 - .12, z + tz * w, a, .5, .08, .2, XT, 30); DEN.push([x + tx * w, y + H2 - .2, z + tz * w, R, ...c]); };
    for (const [w, p] of JSON.parse($('#bd').textContent).d) { let con = 14, ben = 1; for (let i = 0; i + 3 < p.length; i += 2) { const [x0, z0, x1, z1] = p.slice(i, i + 4), l = hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / l, uz = (z1 - z0) / l; let s = con; for (; s < l; s += w > 7 ? 32 : 28) { const x = x0 + ux * s - uz * ben * (w / 2 + .3), z = z0 + uz * s + ux * ben * (w / 2 + .3); if (ngoai(x, z) || abs(z) < 26 || DEN.some(d => hypot(d[0] - x, d[2] - z) < 17)) continue; w > 7 ? cotDen(x, z, uz * ben, -ux * ben, 8, 1.6, 30, [270, 200, 120]) : cotDen(x, z, uz * ben, -ux * ben, 5.6, .9, 24, [190, 112, 46]); ben = -ben; } con = s - l; } }
    for (let x = 322; x < 570; x += 36) for (const s of [-1, 1]) for (const t of [-1, 1]) cotDen(x * s, 18.7 * t, 0, -t, 9.5, 2.4, 34, [300, 232, 150]); }
  await nghi(); for (const b of [hopB, ...(nhe ? [hopC] : []), mai, chop, tru, lc, bon, tan, ...(nhe ? [tanG] : []), dua, than, cot]) tg += b.xong();
  dungXe(Q.lan, m); datTen(Q.nhan); G.dem = { nha: Q.mang.nha[1] / Q.mang.nha[3], cay: nc }; return tg;
}
/* ---- xe chay ---- */
const DAI = NHE ? 1180 : 1840; function dungXe(lan, m) {
  const r = ngau(.53), nhe = NHE, MX = ['#e9e9e6', '#f4f4f2', '#1c1f22', '#8b9094', '#5b6065', '#7c1717', '#17324f', '#c9c4b6', '#2e3b33'].map(mauT), MM = ['#a31c1c', '#1d2023', '#23406b', '#c9c9c6', '#5b5f63', '#7a1f3c'].map(mauT), T_ = { con: [], tai: [], buyt: [], may: [] };
  lan.forEach(([z, ...cao], j) => { const cau = abs(z) < 9, trong = abs(z) == 3 || abs(z) < 12 && !cau, huong = z > 0 ? 1 : -1; let s = r() * 20; const v0 = cau ? (trong ? 15.5 : 13) : (trong ? 11 : 8.5);
    while (s < DAI - 14) { const k = r(), loai = cau ? (k < .74 ? 'con' : k < .93 ? 'tai' : 'buyt') : trong ? (k < .55 ? 'con' : k < .68 ? 'tai' : k < .72 ? 'buyt' : 'may') : (k < .08 ? 'con' : 'may'); T_[loai].push({ s, z: z + (loai == 'may' ? (r() - .5) * 2.4 : (r() - .5) * .3), v: v0, h: huong, cao, c: loai == 'may' ? MM[r() * 6 | 0] : loai == 'buyt' ? mauT(r() < .6 ? '#1d7a46' : '#d9a514') : MX[r() * 9 | 0], k: r() }); s += loai == 'may' ? 3 + r() * (nhe ? 34 : 13) : (cau ? 20 : 14) + r() * (nhe ? 120 : 55); } });
  let tong = 0; for (const k in T_) { const L = T_[k].sort((a, b) => a.k * 997 % 1 - b.k * 997 % 1), g = HX[k](), o = new T.InstancedMesh(g, m, L.length), a = new Float32Array(L.length * 4), b = new Float32Array(L.length * 4); L.forEach((x, i) => { a.set([...x.c, 28], i * 4); b.set([0, 0, x.k, 0], i * 4); }); g.setAttribute('iC', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('iK', new T.InstancedBufferAttribute(b, 4)); o.frustumCulled = false; o.receiveShadow = true; o.matrixAutoUpdate = false; S.add(o); xe.push([o, L, { con: [4.9, 2.2], tai: [8.4, 2.8], buyt: [11.8, 3], may: [2, .8] }[k]]); tong += L.length; }
  const g = new T.PlaneGeometry(1, 1).rotateX(-PI / 2); xeM = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;varying float d;void main(){u=uv*2.-1.;vec4 w=instanceMatrix*vec4(position,1.);d=max(abs(w.x)-300.,0.);gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z-=6e-5*gl_Position.w;}', fragmentShader: 'varying vec2 u;varying float d;void main(){vec2 q=abs(u);float a=(1.-smoothstep(.55,1.,q.x))*(1.-smoothstep(.45,1.,q.y));gl_FragColor=vec4(0.,0.,0.,a*.62*(1.-smoothstep(' + (NHE ? '190.,270.' : '380.,520.') + ',d)));}' }), tong); xeM.frustumCulled = false; xeM.renderOrder = 2; S.add(xeM); xeD = denXe(tong); coXe = true; chayXe(0); G.xe = tong;
}
/* an xe dung chan giua mat va cau kien dang xem o gan */
function chanXe(x, y, z, d) { if (!(CK.chon > 0) || !CK.gan) return false; const p = cam.position, q = CK.gan, ux = q.x - p.x, uz = q.z - p.z, l = ux * ux + uz * uz, t = l ? kep(((x - p.x) * ux + (z - p.z) * uz) / l) : 0; return hypot(p.x + ux * t - x, p.z + uz * t - z) < d * .5 + 1.6 && abs(y - p.y) < 9; }
function satMay(X, y, z, kt) { const p = cam.position; if (abs(y + 1.5 - p.y) > 7) return 0; const d = max(abs(X - p.x) - kt[0] / 2, (abs(z - p.z) - kt[1] / 2) * 1.6), t = kep((5.2 - d) / 1.3); return t * t * (3 - 2 * t); }
function chayXe(dt) {
  if (!coXe) return; let n = 0; const B = xeM.instanceMatrix.array; for (const [o, L, kt] of xe) { const A = o.instanceMatrix.array; L.forEach((x, i) => { if (i >= o.count) return; x.s = (x.s + x.v * dt) % DAI; const X = (x.s - DAI / 2) * x.h, t = kep((X + 315) / 10, 0, x.cao.length - 1.001), j = t | 0, y0 = x.cao[j], y1 = x.cao[j + 1], y = tron(y0, y1, t - j), d = abs(X) > 315 ? 0 : (y1 - y0) / 10, l = 1 / hypot(1, d), c = l * x.h, s = d * l; A.set([c, s, 0, 0, -s * x.h, l, 0, 0, 0, 0, x.h, 0, X, y + .02, x.z, 1], i * 16); B.set([kt[0] * l, kt[0] * d * l, 0, 0, 0, 1, 0, 0, 0, 0, kt[1], 0, X, y + .035, x.z, 1], n++ * 16); const f = satMay(X, y, x.z, kt), K = o.geometry.attributes.iK; if (!NHE && K.array[i * 4 + 3] != f) { K.array[i * 4 + 3] = f; K.needsUpdate = true; } if (f > 0) B[n * 16 - 6] *= 1 - f; if (f > (NHE ? .5 : .99) || chanXe(X, y, x.z, kt[0])) { A.fill(0, i * 16, i * 16 + 15); B.fill(0, n * 16 - 16, n * 16 - 1); } }); o.instanceMatrix.needsUpdate = true; } xeM.instanceMatrix.needsUpdate = true;
}
/* ---- ten dia danh ---- */
function datTen(L) { for (const [t, x, y, z] of L) { if (hypot(max(abs(x) - 300, 0), z) > (NHE ? 215 : 1e9)) continue; const e = document.createElement('b'); e.textContent = t; if (/^(Quốc lộ|Đường)/.test(t)) e.className = 'dg'; $('#nhan').append(e); nhanDS.push([e, V(x, y, z), 0]); } }
function datNhan() { const w = KW(), h = KH(), D = []; for (const N of nhanDS) { const [e, p] = N, q = _a.copy(p).project(cam), l = cam.position.distanceTo(p); let k = hienTen && (!document.body.classList.contains('tm') || w <= 860 || (q.x * .5 + .5) * w > 440 || q.y < -.3) && q.z < 1 && abs(q.x) < .96 && q.y < (w <= 860 ? .7 : .8) && q.y > -.62 && l < 900 && l > 25 && (cam.position.y > 20 || e.className && l < 420); const X = (q.x * .5 + .5) * w, Y = (.5 - q.y * .5) * h, r = N[2] || (N[2] = e.offsetWidth / 2 + 6); if (k && D.some(([a, b, c]) => abs(a - X) < r + c && abs(b - Y) < 28)) k = false; e.style.display = k ? '' : 'none'; if (k) { D.push([X, Y, r]); e.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`; } } }


/* ================= bang thuyet minh, chon cau kien, ban do nho ================= */
const hep = () => KW() <= 860 || ngang(), CK = { M: new Map(), H: null, ten: null, chon: 0, luoi: [], can: [], hop: [] }, cd = {}; for (const [L, t] of CD) for (const k of L) cd[k] = t;
const the = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const bangSo = L => { const d = the('dl'); for (const [a, b] of L) { const r = the('div'); r.append(the('dt', '', a), the('dd', '', b)); d.append(r); } return d; };
const batTat = (l, on) => { document.body.classList.toggle(l, on); const b = $(l == 'tm' ? '#bTM' : '#bBD'); b.setAttribute('aria-pressed', on); if (on && hep()) batTat(l == 'tm' ? 'bd' : 'tm', false); };
const thuGon = on => { document.body.classList.toggle('gon', on); const b = $('#bGon'); b.setAttribute('aria-expanded', !on); b.setAttribute('aria-label', on ? 'Mở bảng điều khiển' : 'Thu gọn bảng'); ban = 2; };
/* nut an bang; cham cau kien khac hoac nut Thuyet minh thi bang hien lai */
const nutDong = () => { const b = the('button', 'dong', '✕'); b.setAttribute('aria-label', 'Ẩn bảng'); b.title = 'Ẩn bảng'; b.onclick = () => { batTat('tm', false); vuaLai(); $('#bTM').focus({ preventScroll: true }); ban = 2; }; return b; };
function napTM() {
  document.body.classList.remove('ck');
  const o = $('#bang'), m = TM[vi]; o.replaceChildren(nutDong(), the('h2', '', GN[vi][0]), the('p', '', m.doan), bangSo(m.so)); o.scrollTop = 0;
  if (m.xem.length) { const d = the('div', 'xem'); for (const [t, k] of m.xem) { const b = the('button', '', t); b.onclick = () => { const e = timCK(k); if (e) chonCK(e, true); }; d.append(b); } o.append(the('h3', '', 'Xem cấu kiện trong góc này'), d); }
  if (m.cuoi) o.append(the('p', 'nho', m.cuoi)); o.append(the('p', 'nho', 'Chạm vào bất kỳ phần nào của cầu hoặc đường để xem tên, vật liệu và kích thước. Chạm đúp để xem riêng cấu kiện đó.'));
}
/* ---------- cau kien ---------- */
function lapCK(H) {
  CK.H = H; CK.ten = JSON.parse($('#tv').textContent); const them = (e, o, i) => { if (!e) return; let L = CK.M.get(e); if (!L) CK.M.set(e, L = []); if (i >= 0 || !L.some(x => x[0] == o)) L.push([o, i]); };
  for (const o of S.children) {
    const g = o.geometry; if (!g) continue; if (g.attributes.iC) { const k = g.attributes.iC.array[3]; if (o.isInstancedMesh && k >= 20 && k <= 22) CK.can.push(o); continue; } if (!(o.userData.g < 7)) continue; CK.luoi.push(o);
    if (o.userData.e) o.userData.e.forEach((e, i) => them(e, o, i)); else { const a = g.attributes.mk.array; let t = -1; for (let i = 2; i < a.length; i += 4) { const e = a[i] | a[i + 1] << 8; if (e != t) them(t = e, o, -1); }
      /* chia luoi lon thanh cum nho co khung bao, de do tia nhanh */
      CK.luoi.pop(); const p = g.attributes.position.array, x = g.index.array, N = 1536; for (let s = 0; s < x.length; s += N) { const b = new T.Box3(), n = min(N, x.length - s); for (let i = s; i < s + n; i++) { const j = x[i] * 3; b.min.set(min(b.min.x, p[j]), min(b.min.y, p[j + 1]), min(b.min.z, p[j + 2])); b.max.set(max(b.max.x, p[j]), max(b.max.y, p[j + 1]), max(b.max.z, p[j + 2])); } CK.hop.push([o, s, n, b.expandByScalar(.01)]); } }
  }
}
const tin = e => { const { ck, chu } = CK.H, c = j => chu[ck[j][e - 1]], v = j => CK.ten[c(j)] || c(j); return { goi: ['Cầu', 'Mặt đường và vỉa hè', 'Tường chắn đầu cầu', 'Thoát nước', 'Chiếu sáng', 'Cây xanh', 'An toàn giao thông'][ck[0][e - 1]], nhom: v(1), k: c(1), ten: v(2), tk: c(2), vl: v(3), kt: v(4), a: ck[5][e - 1], b: ck[6][e - 1] }; };
/* cac tam giac cua mot cau kien, toa do that */
function hinhCK(e) {
  const P = [], v = V(0, 0, 0), M = new T.Matrix4(); for (const [o, k] of CK.M.get(e) || []) { const g = o.geometry, p = g.attributes.position, a = g.attributes.mk.array, x = g.index.array; if (k >= 0) o.getMatrixAt(k, M); for (let i = 0; i < x.length; i += 3) { if (k < 0 && (a[x[i] * 4 + 2] | a[x[i] * 4 + 3] << 8) != e) continue; for (let j = 0; j < 3; j++) { v.fromBufferAttribute(p, x[i + j]); if (k >= 0) v.applyMatrix4(M); P.push(v.x, v.y, v.z); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeBoundingBox(); return g;
}
/* huong mat lon nhat cua cau kien quay ve phia nguoi xem, de lai gan thi nhin chinh dien */
function huong(g, h) { const p = g.attributes.position.array, s = V(0, 0, 0); for (let i = 0; i < p.length; i += 9) { _a.set(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]); _b.set(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]); _a.cross(_b); if (_a.dot(h) > 0) s.add(_a); } return s.lengthSq() > 0 ? s.normalize() : s.copy(h).normalize(); }
const rc = new T.Raycaster(); rc.far = 1200;
function chamTai(x, y) { rc.setFromCamera(new T.Vector2(x / KW() * 2 - 1, 1 - y / KH() * 2), cam); const D = rc.intersectObjects(CK.luoi, false); for (const [o, s, k, b] of CK.hop) if (rc.ray.intersectsBox(b)) { const g = o.geometry; g.setDrawRange(s, k); o.raycast(rc, D); g.setDrawRange(0, Infinity); } let h; for (const x of D) if (!h || x.distance < h.distance) h = x; const n = rc.intersectObjects(CK.can, false)[0]; if (n && (!h || n.distance < h.distance)) return -1; if (!h) return 0; CK.diem = h.point; const s = h.object.userData.e; if (s) return s[h.instanceId]; const a = h.object.geometry.attributes.mk.array, i = h.face.a * 4; return a[i + 2] | a[i + 3] << 8; }
const mT = new T.MeshBasicMaterial({ color: new T.Color(1.15, .62, .03), transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), mV = new T.LineBasicMaterial({ color: new T.Color(2.2, 1.5, .25), transparent: true, depthWrite: false }), nT = new T.Group(); S.add(nT);
function boChon() { boRieng(); if (!CK.chon) return; CK.chon = 0; CK.gan = null; nT.children.forEach(o => o.geometry.dispose()); nT.clear(); napTM(); ban = 2; }
const lyT = x => `Km0+${x.toFixed(1).replace('.', ',')}`;
/* bang thong tin cua cau kien dang chon */
function napCK(e) {
  const o = $('#bang'), t = tin(e), p = cd[t.k], mm = /\d/.test(t.kt || ''), co = /\d m\b/.test(t.kt || ''), so = [['Vật liệu', t.vl], ['Kích thước' + (mm && !co ? ' (mm)' : ''), t.kt]], nho = the('p', 'nho', RI.on ? mm && co ? 'Số không ghi đơn vị: mm' : '' : (matchMedia('(pointer:coarse)').matches ? 'Chạm' : 'Bấm') + ' đúp: xem riêng'); if (t.a) so.push(['Vị trí', t.b - t.a > 1.5 ? `${lyT(t.a)} đến ${lyT(t.b)}` : lyT(t.a)]);
  document.body.classList.add('ck'); o.replaceChildren(nutDong(), the('span', 'nhom', t.goi), the('h2', '', t.ten)); if (p) o.append(the('p', '', p)); o.append(bangSo(so.filter(x => x[1]))); if (!RI.on) { const d = the('div', 'xem'); d.append(...CK.nut, nho); o.append(d); } else if (nho.textContent) o.append(nho); o.scrollTop = 0;
}
function chonCK(e, bayGan) {
  nT.children.forEach(o => o.geometry.dispose()); nT.clear(); CK.chon = e; CK.gan = null; const o = $('#bang'), ve = the('button', 'chinh', 'Về thuyết minh'); ve.onclick = boChon; ban = 2; batTat('tm', true); document.body.classList.toggle('ck', e > 0);
  if (e < 0) { const d = the('div', 'xem'); d.append(ve); o.replaceChildren(nutDong(), the('span', 'nhom', 'Cảnh quan'), the('h2', '', 'Nhà dân (minh họa)'), the('p', '', NHA_MH), d); o.scrollTop = 0; return; }
  const g = hinhCK(e), b = g.boundingBox, tam = b.getCenter(V(0, 0, 0)), r = b.getSize(V(0, 0, 0)).length() / 2, m = new T.Mesh(g, mT); m.renderOrder = 3; nT.add(m); if (g.attributes.position.count < 120000) { const l = new T.LineSegments(new T.EdgesGeometry(g, 28), mV); l.renderOrder = 4; nT.add(l); }
  const gan = the('button', '', 'Lại gần');
  /* cau kien dai (dam, duong) thi lai gan diem dang nhin, khong lui ra giua cau kien */
  gan.onclick = () => { const p = b.clampPoint(dk.target, V(0, 0, 0)).lerp(tam, r < 12 ? 1 : .35), h = cam.position.clone().sub(p), l = h.length(), k = min(l, max(6, min(r, 14) * 2.6)), n = huong(g, h); CK.gan = k < 40 ? p : null; n.y = max(n.y, .12); bayToi(p.clone().add(h.normalize().multiplyScalar(.55).add(n).setLength(k)), p); }; CK.nut = [ve, gan]; napCK(e); if (bayGan && r / cam.position.distanceTo(tam) < .05) gan.onclick();   /* cau kien nho o xa: tu bay lai gan */
}
/* tim cau kien theo ten, uu tien cai dang thay ro trong khung hinh */
function timCK(k) {
  const { ck, chu } = CK.H, id = chu.indexOf(k), L = [], v = V(0, 0, 0), ng = ngang(), trai = ng ? 240 : hep() ? 0 : 360; cam.updateMatrixWorld(); if (id < 0) return 0; let du = 0;
  for (let i = 0; i < ck[2].length; i++) if (ck[2][i] == id && CK.M.has(i + 1)) { const [o, n] = CK.M.get(i + 1)[0]; L.push([i + 1, abs(ck[5][i] - 320 - tron(cam.position.x, dk.target.x, .45)), o, n]); } L.sort((a, b) => a[1] - b[1]);
  const t0 = performance.now(); for (const [e] of L.slice(0, 40)) { if (performance.now() - t0 > 450) break; const p = hinhCK(e).attributes.position, n = p.count; let dat = 0; for (let j = 0; j < 14; j++) { const i = (n * (j + .5) / 14 | 0); v.fromBufferAttribute(p, i - i % 3).lerp(V(0, 0, 0).fromBufferAttribute(p, i - i % 3 + 1), .4).lerp(V(0, 0, 0).fromBufferAttribute(p, i - i % 3 + 2), .3).project(cam); const x = (v.x * .5 + .5) * KW(), y = (.5 - v.y * .5) * KH(); if (v.z < 1 && x > trai && x < KW() - (ng ? 256 : 0) && y > (ng ? 12 : 90) && y < KH() - (ng ? 12 : hep() ? cao_.day + cao_.bang + 30 : 170) && chamTai(x, y) == e) dat++; if (dat > 1) { CK.ro = true; return e; } } if (dat && !du) du = e; }
  CK.ro = !!du;   return du || (L[0] && L[0][0]) || 0;
}
{ let q = null; cv.addEventListener('pointerdown', e => q = e.isPrimary && e.button == 0 ? [e.clientX, e.clientY, performance.now()] : null); cv.addEventListener('pointerup', e => { if (performance.now() - (RI.luc ?? -999) < 60) return; if (!q || hypot(e.clientX - q[0], e.clientY - q[1]) > 7 || performance.now() - q[2] > 600) return; const k = RI.o && RI.o[0] == e.clientX && RI.o[1] == e.clientY ? RI.o[3] : chamTai(e.clientX, e.clientY); if (RI.on) { if (!document.body.classList.contains('tm')) { batTat('tm', true); vuaLai(); } return; } k ? chonCK(k) : boChon(); }); addEventListener('keydown', e => { if (e.key == 'Escape') RI.on ? boRieng() : boChon(); }); }
/* ---------- ban do nho: cung huong voi mat cat doc, M1 ben trai ---------- */
function banDo() {
  const Q = JSON.parse($('#bd').textContent), e = $('#ban'), d = (a, z) => { let s = ''; for (let i = 0; i < a.length; i += 2) s += (i ? 'L' : 'M') + a[i] + ' ' + a[i + 1]; return s + (z || ''); }, bac = [sin(GOC), cos(GOC)], x0 = 202.55 - 320, x1 = 441.05 - 320;
  let h = '<rect x="-350" y="-200" width="700" height="400" fill="#e2dfd5"/>' + Q.n.map(a => `<path d="${d(a, 'Z')}" fill="#9dbfd6"/>`).join('') + Q.d.map(([w, a]) => `<path d="${d(a)}" stroke="${w > 7 ? '#8d9296' : '#fff'}" stroke-width="${w > 7 ? w + 3 : w}" fill="none" stroke-linejoin="round"/>`).join('');
  h += `<path d="M-350 0H350" stroke="#8d9296" stroke-width="37"/><path d="M${68 - 320} 0H${578 - 320}" stroke="#5b6872" stroke-width="19"/><path d="M${x0} 0H${x1}" stroke="#0f4c9e" stroke-width="19"/><path d="M-350 0H350" stroke="#fff" stroke-width="1.6"/>`;
  const chu = (x, y, t, g, c = '') => `<text x="${x}" y="${y}" class="${c}" ${g ? `transform="rotate(${g} ${x} ${y})"` : ''}>${t}</text>`; h += chu(-338, -30, 'Thủ Đức') + chu(338, -30, 'An Sương', 0, 'ph') + chu(74, -112, 'Nguyễn Văn Quá', 0, 'ph') + chu(-60, 176, 'Nguyễn Thị Đặng', 0) + chu(2, 48, 'Cầu vượt', 0, 'gi');
  h += `<g transform="translate(312 160) rotate(${Math.atan2(bac[0], bac[1]) * 180 / PI})"><path d="M0 -24L10 10L0 4L-10 10Z" fill="#14202b"/></g>` + chu(328, 146, 'B', 0, 'gi') + '<g id="mt"><path d="M0 0L-46 -84A96 96 0 0 1 46 -84Z" fill="#f2b01e" opacity=".55"/><circle r="11" fill="#f2b01e" stroke="#14202b" stroke-width="3.5"/></g>';
  e.innerHTML = h; e.addEventListener('click', v => { const [fx, fz] = trongO(e, v), x = fx * 700 - 350, z = fz * 400 - 200, q = V(x, abs(z) < 12 && x > x0 && x < x1 ? 12 : 6, z), p = cam.position.clone().sub(dk.target); if (p.length() > 260) p.setLength(170); else if (p.length() < 70) p.setLength(70); p.y = max(p.y, p.length() * .45); bayToi(q.clone().add(p), q); });
}
function datMat() { const e = $('#mt'); if (!e || !document.body.classList.contains('bd')) return; cam.getWorldDirection(_a); e.setAttribute('transform', `translate(${kep(cam.position.x, -338, 338).toFixed(1)} ${kep(cam.position.z, -188, 188).toFixed(1)}) rotate(${(Math.atan2(_a.x, -_a.z) * 180 / PI).toFixed(1)})`); }


/* ================= am thanh: tu tao trong trinh duyet, khong dung tep thu san ================= */
const AT = { c: null, on: false, t: 0, coi: 5, qua: 1.5, to: .75 };
function lapAm() {
  const c = AT.c ||= new (window.AudioContext || window.webkitAudioContext)(), n = c.sampleRate * 5, on = (nau) => { const b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = nau ? (y = (y + .02 * w) / 1.02) * 3.2 : w * .5; } for (let i = 0, m = 4000; i < m; i++) d[i] = d[i] * i / m + d[n - m + i] * (1 - i / m); } const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopEnd = (n - 4000) / c.sampleRate; s.start(); return s; }, loc = (t, f, q = .7) => { const x = c.createBiquadFilter(); x.type = t; x.frequency.value = f; x.Q.value = q; return x; }, nac = (v = 0) => { const g = c.createGain(); g.gain.value = v; return g; }, noi = (...x) => { x.reduce((a, b) => (a.connect(b), b)); return x[x.length - 1]; };
  const nau = on(true), trang = on(false), tong = AT.tong = nac(), nen = c.createDynamicsCompressor(); noi(tong, nen, c.destination);
  /* vong nhe cua pho xa */ AT.vong = nac(.5); { const n = c.sampleRate * 1.3 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } const v = c.createConvolver(); v.buffer = b; noi(AT.vong, v, loc('lowpass', 1800), tong); }
  AT.xa = nac(); noi(nau, loc('lowpass', 520), AT.xa, tong); AT.lop = nac(); const nhip = nac(.8); for (const [f, a] of [[.07, .16], [.19, .09]]) { const l = c.createOscillator(), g = nac(a); l.frequency.value = f; l.connect(g).connect(nhip.gain); l.start(); }   /* dong xe luc day luc thua */ noi(trang, loc('bandpass', 620, .55), loc('lowpass', 1500), nhip, AT.lop, tong);
  AT.gan = nac(); AT.ben = c.createStereoPanner(); noi(nau, loc('bandpass', 260, .8), AT.gan, AT.ben, tong); AT.rit = nac(); noi(trang, loc('bandpass', 1700, .5), AT.rit, AT.ben);
  AT.mua = nac(); noi(trang, loc('highpass', 1500), loc('lowpass', 7500), AT.mua, tong); AT.muaT = nac(); noi(nau, loc('bandpass', 700, .5), AT.muaT, tong);
  AT.de = nac(); for (const [f, r, p] of [[4350, 17, -.5], [4720, 21, .55], [3980, 14, .1]]) { const o = c.createOscillator(), l = c.createOscillator(), l2 = c.createOscillator(), g = nac(0), g1 = nac(.5), g2 = nac(.5), v = nac(.5), s = c.createStereoPanner(); o.frequency.value = f; l.type = 'square'; l.frequency.value = r; l2.type = 'square'; l2.frequency.value = .45 + r * .02; l.connect(g1).connect(g.gain); l2.connect(g2).connect(v.gain); s.pan.value = p; noi(o, g, v, s, AT.de); o.start(); l.start(); l2.start(); } AT.de.connect(tong);
}
const dich = (g, v, s = .25) => g.gain.setTargetAtTime(v, AT.c.currentTime, s);
function batAm(on) { if (on && !AT.tong) lapAm(); AT.on = on; $('#bAm').setAttribute('aria-pressed', on); if (!AT.tong) return; if (on) AT.c.resume(); dich(AT.tong, on && !document.hidden ? AT.to : 0, on ? .9 : .15); if (!on) setTimeout(() => { if (!AT.on) AT.c.suspend(); }, 900); }
/* coi xe nho, xa: mot hoac hai tieng bip ngan, lot qua lop vong nen nghe thoang qua */
function coi() {
  const c = AT.c, t = c.currentTime + .03, o = c.createStereoPanner(), g = c.createGain(), f = c.createBiquadFilter(), k = Math.random() < .45 ? 2 : 1, x0 = 400 + Math.random() * 110, v = (.085 + Math.random() * .04) * AT.do_; f.frequency.value = 1500; f.Q.value = .5; g.gain.value = 0; o.pan.value = Math.random() * 1.5 - .75; f.connect(g).connect(o); o.connect(AT.tong); o.connect(AT.vong);
  for (const h of [x0, x0 * 1.26]) { const s = c.createOscillator(); s.type = 'triangle'; s.frequency.value = h; const s2 = c.createOscillator(), g2 = c.createGain(); s2.type = 'sawtooth'; s2.frequency.value = h; g2.gain.value = .35; s.connect(f); s2.connect(g2).connect(f); for (const z of [s, s2]) { z.start(t); z.stop(t + 1); } }
  for (let i = 0; i < k; i++) { const a = t + i * .26, d = k > 1 ? .1 : .13 + Math.random() * .1; g.gain.setTargetAtTime(v, a, .015); g.gain.setTargetAtTime(0, a + d, .035); } AT.soCoi = (AT.soCoi || 0) + 1;
}
/* mot xe may chay ngang qua: lon dan, troi tu ben nay sang ben kia roi nho dan */
function xeQua() {
  const c = AT.c, t = c.currentTime + .03, d = 4.5 + Math.random() * 3.5, o = c.createStereoPanner(), g = c.createGain(), f = c.createBiquadFilter(), h = 62 + Math.random() * 34, b = Math.random() < .5 ? -1 : 1, v = (.05 + Math.random() * .035) * AT.do_; f.type = 'lowpass'; f.frequency.value = 620; f.Q.value = .4; g.gain.setValueAtTime(0, t); g.gain.setValueCurveAtTime(Float32Array.from({ length: 48 }, (_, i) => v * sin(PI * i / 47) ** 3), t, d); o.pan.setValueAtTime(-.8 * b, t); o.pan.linearRampToValueAtTime(.8 * b, t + d);
  for (const [k, m] of [[1, .6], [2.01, .5], [3.98, .22]]) { const s = c.createOscillator(), a = c.createGain(); s.type = 'sawtooth'; a.gain.value = m; s.frequency.setValueAtTime(h * k * 1.05, t); s.frequency.linearRampToValueAtTime(h * k * .93, t + d); s.connect(a).connect(f); s.start(t); s.stop(t + d); } f.connect(g).connect(o).connect(AT.tong); o.connect(AT.vong);
}
function chayAm(dt) {
  if (!AT.on || (AT.t += dt) < .1) return; const d = AT.t; AT.t = 0; const p = cam.position, m = G.mua.value, dm = G.dem.value, xa = hypot(max(abs(p.z) - 16, 0), max(p.y - 9, 0)); let g = 0, b = 0;
  for (const [o, L, kt] of xe) { const A = o.instanceMatrix.array, w = kt[0] > 3 ? kt[0] > 6 ? 1.5 : 1 : .55; for (let i = 12; i < A.length; i += 16) { const l = hypot(A[i] - p.x, A[i + 1] - p.y, A[i + 2] - p.z); if (l < 60) { const k = w / (1 + (l / 8) ** 2); if (k > g) { g = k; b = i; AT.x = [A[i] - p.x, A[i + 2] - p.z]; } } } }
  const k = AT.do_ = max(.55, 1 / (1 + xa / 90)) * (RI.on ? .5 : 1), ngu = 1 - .45 * dm * (gio > 22 || gio < 5 ? 1 : .3); dich(AT.xa, .4 * k * ngu, .5); dich(AT.lop, (.26 + .06 * m) * k * ngu, .5); dich(AT.gan, .34 * min(g, 1), .2); dich(AT.rit, (.06 + .12 * m) * min(g, 1), .2); if (g) { cam.getWorldDirection(_a); AT.ben.pan.setTargetAtTime(kep((-_a.z * AT.x[0] + _a.x * AT.x[1]) / 25, -.8, .8), AT.c.currentTime, .1); }
  const kin = abs(p.z) < 8.7 && G.mc.value && p.x > -118 && p.x < 122 && p.y < 12 ? .45 : 1; dich(AT.mua, .5 * m * kin, .4); dich(AT.muaT, .55 * m, .4); dich(AT.de, .045 * dm * (1 - m) * kep(xa / 60 + .25), .6);
  if ((AT.coi -= d) < 0) { AT.coi = (dm > .5 ? 18 : 10) + Math.random() * 15; coi(); } if ((AT.qua -= d) < 0) { AT.qua = (dm > .5 ? 8 : 4) + Math.random() * 6; xeQua(); }
}
document.addEventListener('visibilitychange', () => { if (AT.on) dich(AT.tong, document.hidden ? 0 : AT.to, .1); });
/* trinh duyet chi cho phat tieng sau khi nguoi xem cham vao trang: cham lan dau thi tieng pho len dan. Nguoi xem da tat thi nho, lan sau khong tu bat */
{ const L = ['pointerup', 'keydown'], f = e => { if (AT.on || nho_.doc('ntd-am') == '0') return L.forEach(k => removeEventListener(k, f, true)); if (!$('#cho').classList.contains('xong') || e.target.closest?.('#bAm') || !e.isTrusted) return; L.forEach(k => removeEventListener(k, f, true)); (AT.c ||= new (window.AudioContext || window.webkitAudioContext)()).resume(); setTimeout(() => AT.on || batAm(true), 900); };   /* xin phep phat tieng ngay luc cham, dung tieng sau mot nhip de khong lam khung thao tac dau tien */ for (const k of L) addEventListener(k, f, true); }


/* ================= tu tham quan: lan luot 8 goc, moi goc dung du lau de doc het phan thuyet minh ================= */
/* cach may quay troi nhe o tung goc: xoay quanh diem nhin (radian) hoac di chuyen [doc tuyen, sang phai, len cao] (m) */
const TROI_ = [{ x: .30 }, { x: -.28 }, { d: [30, 0, 0] }, { d: [22, 0, 0] }, { d: [118, 0, 0], cau: 1, cao: 2.7 }, { d: [-10, 0, 0] }, { d: [-34, 0, 0] }, { x: .22 }], TQ = { on: false, i: 0, t: 0, s: 0, dau: 0 };
function batTQ(on) { if (on == TQ.on) return; TQ.on = on; const b = $('#bTQ'); b.setAttribute('aria-pressed', on); b.firstChild.textContent = on ? 'Dừng tham quan' : 'Tự tham quan'; b.setAttribute('aria-label', b.textContent); b.style.setProperty('--p', 0); document.body.classList.toggle('tq', on); if (on) { boChon(); batTat('tm', true); TQ.dau = 0; toiGoc(0); } }
function toiGoc(i) { TQ.i = i; TQ.t = 0; TQ.s = kep(TM[i].doan.split(/\s+/).length / 2.8 + 3, 12, 22); den(i); const c = TROI_[i].cao; if (c && bay) { bay.b.y += c; bay.d.y += c * .6; } }
function chayTQ(dt) {
  if (!TQ.on) return; const b = $('#bTQ'); b.style.setProperty('--p', ((TQ.i + min(1, TQ.t / TQ.s)) / GN.length).toFixed(3)); if (bay) return; TQ.t += dt;
  const k = TROI_[TQ.i], u = TQ.t / TQ.s, v = dt / TQ.s * 1.18 * min(1, u * 7, max(0, (1 - u) * 7)); if (!giam()) { if (k.x) { _a.copy(cam.position).sub(dk.target).applyAxisAngle(_b.set(0, 1, 0), k.x * v); cam.position.copy(dk.target).add(_a); } else { const y0 = caoCau(cam.position.x), x = k.d[0] * v; _a.set(x, k.d[2] * v, -k.d[1] * v); cam.position.add(_a); dk.target.add(_a); if (k.cau) { const h = caoCau(cam.position.x) - y0; cam.position.y += h; dk.target.y += h; } } cam.lookAt(dk.target); ban = 2; }
  if (TQ.t >= TQ.s) { if (TQ.i + 1 < GN.length) toiGoc(TQ.i + 1); else { batTQ(false); den(0); } }
}
const caoCau = x => { const D = CK.H.doc, i = kep((x + 300) / 10, 0, D.length - 1.001), j = i | 0; return tron(D[j][0] ?? 6, D[j + 1][0] ?? 6, i - j); };
/* nguoi xem cham vao canh, ban do, mat cat hay phim di chuyen thi dung tham quan ngay */
addEventListener('pointerdown', e => { if (TQ.on && e.target.closest?.('#c,#ban,#doc,#truoc,#sau,#bang button')) batTQ(false); }, true); cv.addEventListener('wheel', () => batTQ(false), { passive: true }); addEventListener('keydown', e => { if (TQ.on && /^(Key[WASDEQ]|Arrow|Bracket|Escape)/.test(e.code) && e.target.id != 'h') batTQ(false); }, true);


/* ================= xem rieng mot cau kien: cham dup thi cau kien to gan bang man hinh, moi thu xung quanh an het =================
   Cau kien duoc chep ra mot luoi rieng o lop 3, may quay chi nhin lop 3 nen khong phai dong toi canh cu. */
/* net vien manh cho de doc hinh khoi */
const mNet = new T.LineBasicMaterial({ color: new T.Color(.02, .03, .045), transparent: true, opacity: .42, depthWrite: false }); mNet.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z-=5e-5*gl_Position.w;'); };
const _m = new T.Color(), RI = { on: false, m: null, cu: null, g: null, x: 0, y: 0 }, mcTrong = new T.DataTexture(new Uint16Array([T.DataUtils.toHalfFloat(-99)]), 1, 1, T.RedFormat, T.HalfFloatType); mcTrong.needsUpdate = true;
/* hinh day du cua cau kien (mo hinh chinh da bo cac mat bi che khuat cho nhe): muc luc doc mot lan, moi hinh chi doc dung doan cua no. o < 0: muc luc */
async function docRieng(o, n) {
  const muc = o < 0, tl = await fetch(muc ? 'm3.dat' : 'm4.dat', muc ? {} : { headers: { Range: `bytes=${o}-${o + n - 1}` } }); if (!tl.ok) throw 0; let b = new Uint8Array(await tl.arrayBuffer()); if (!muc && tl.status == 200) b = b.slice(o, o + n); const k = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.hostname + '|ntd-9f41c7')), t = muc ? 'AES-CBC' : 'AES-CTR', kh = await crypto.subtle.importKey('raw', k, t, false, ['decrypt']);
  if (muc) return new Uint8Array(await crypto.subtle.decrypt({ name: t, iv: b.subarray(0, 16) }, kh, b.subarray(16))); const c = new Uint8Array(16); c.set([201, 238, 111, 18, 173, 74, 208, 193]); new DataView(c.buffer).setUint32(12, o / 16); return new Uint8Array(await crypto.subtle.decrypt({ name: t, counter: c, length: 64 }, kh, b));
}
const xaNen = async b => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), RG = { muc: null, hinh: new Map() };
function mucRieng() {
  return RG.muc ||= (async () => { const b = await xaNen(await docRieng(-1)), n = new DataView(b.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(b.subarray(4, 4 + n))), N = H.n, o = 4 + n, u = new Uint8Array(N * 48); for (let j = 0; j < 4; j++) for (let i = 0; i < N * 12; i++) u[i * 4 + j] = b[o + j * N * 12 + i]; const m = new Float32Array(u.buffer), q = o + N * 48, D = new Map(); for (let i = 0; i < N; i++) { const e = b[q + 2 * i] | b[q + 2 * i + 1] << 8, h = b[q + 2 * (N + i)] | b[q + 2 * (N + i) + 1] << 8; let L = D.get(e); if (!L) D.set(e, L = []); L.push([h, Array.from({ length: 12 }, (_, k) => m[k * N + i])]); } return { hinh: H.hinh, dat: D }; })().catch(e => { RG.muc = null; throw e; });
}
/* mot hinh: dinh, mat, vat lieu; phap tuyen tinh lai theo goc gay 32 do */
function hinhDu(k, h) {
  let p = RG.hinh.get(k); if (p) return p; p = (async () => {
    const [nv, nf, o, n, x0, y0, z0, sx, sy, sz] = h[k], b = await xaNen(await docRieng(o, n)), v = new Float32Array(nv * 3), lo = [x0, y0, z0], sc = [sx, sy, sz]; let c = 0;
    for (let j = 0; j < 3; j++, c += 2 * nv) for (let i = 0, a = 0; i < nv; i++) { a = (a + b[c + i] + (b[c + nv + i] << 8)) & 65535; v[i * 3 + j] = lo[j] + a * sc[j]; }
    const m = b.subarray(c, c + nf), f = new Uint32Array(nf * 3), l = 3 * nf; c += nf; const z = i => { const q = b[c + i] | b[c + l + i] << 8 | b[c + 2 * l + i] << 16; return (q >>> 1) ^ -(q & 1); }; for (let i = 0, a = 0; i < nf; i++) { a += z(i); const d = a + z(nf + i); f[i * 3] = a; f[i * 3 + 1] = d; f[i * 3 + 2] = d + z(2 * nf + i); }
    const F = new Float32Array(nf * 3), U = new Float32Array(nf * 3), dau = new Uint32Array(nv + 1), A = V(0, 0, 0), B = V(0, 0, 0); for (let i = 0; i < nf; i++) { const [r, s, t] = [f[i * 3] * 3, f[i * 3 + 1] * 3, f[i * 3 + 2] * 3]; A.set(v[s] - v[r], v[s + 1] - v[r + 1], v[s + 2] - v[r + 2]).cross(B.set(v[t] - v[r], v[t + 1] - v[r + 1], v[t + 2] - v[r + 2])); A.toArray(F, i * 3); A.normalize().toArray(U, i * 3); }
    for (const q of f) dau[q + 1]++; for (let i = 0; i < nv; i++) dau[i + 1] += dau[i]; const cho = dau.slice(), ke = new Uint32Array(nf * 3); for (let i = 0; i < f.length; i++) ke[cho[f[i]]++] = i / 3 | 0; const N = new Float32Array(nf * 9), g = cos(32 * PI / 180);
    for (let i = 0; i < f.length; i++) { const t = (i / 3 | 0) * 3; A.set(0, 0, 0); for (let j = dau[f[i]]; j < dau[f[i] + 1]; j++) { const q = ke[j] * 3; if (U[t] * U[q] + U[t + 1] * U[q + 1] + U[t + 2] * U[q + 2] > g) { A.x += F[q]; A.y += F[q + 1]; A.z += F[q + 2]; } } A.normalize().toArray(N, i * 3); }
    return { v, f, m, N };
  })(); p.catch(() => RG.hinh.delete(k)); RG.hinh.set(k, p); return p;
}
async function luoiDu(e) {
  const { hinh, dat } = await mucRieng(), D = dat.get(e); if (!D) throw 0; const H = await Promise.all(D.map(x => hinhDu(x[0], hinh))); let n = 0; for (const h of H) n += h.f.length; const P = new Float32Array(n * 3), N = new Float32Array(n * 3), K = new Uint8Array(n * 4), M = new T.Matrix4(), Q = new T.Matrix3(), v = V(0, 0, 0); let c = 0;
  H.forEach((h, i) => { M.set(...D[i][1], 0, 0, 0, 1); Q.getNormalMatrix(M); const nguoc = M.determinant() < 0; for (let t = 0; t < h.f.length; t += 3) for (let j = 0; j < 3; j++, c++) { const q = t + (nguoc ? 2 - j : j); v.fromArray(h.v, h.f[q] * 3).applyMatrix4(M).toArray(P, c * 3); v.fromArray(h.N, q * 3).applyMatrix3(Q).normalize().toArray(N, c * 3); K[c * 4] = h.m[t / 3]; } });
  return luoiTu(P, N, K);
}
const luoiTu = (P, N, K) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('mk', new T.BufferAttribute(K, 4)); g.computeBoundingBox(); g.computeBoundingSphere(); return g; };
/* khong tai duoc hinh day du (mat mang) thi chep tu mo hinh chinh, co the ho mat khuat */
/* luoi rieng giu nguyen vat lieu that: vi tri, phap tuyen, ma vat lieu */
function luoiRieng(e) {
  const P = [], N = [], K = [], v = V(0, 0, 0), M = new T.Matrix4(), Q = new T.Matrix3();
  for (const [o, k] of CK.M.get(e) || []) { const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, a = g.attributes.mk.array, x = g.index.array; if (k >= 0) { o.getMatrixAt(k, M); Q.getNormalMatrix(M); }
    for (let i = 0; i < x.length; i += 3) { if (k < 0 && (a[x[i] * 4 + 2] | a[x[i] * 4 + 3] << 8) != e) continue; for (let j = 0; j < 3; j++) { const q = x[i + j]; v.fromBufferAttribute(p, q); if (k >= 0) v.applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, q); if (k >= 0) v.applyMatrix3(Q); v.normalize(); N.push(v.x, v.y, v.z); K.push(a[q * 4], 0, 0, 0); } } }
  return luoiTu(new Float32Array(P), new Float32Array(N), new Uint8Array(K));
}
/* rai diem mau deu tren be mat. Cau kien dai ma manh (lan can, ong, bo via, vach son) thi chi lay mot doan quanh cho vua cham, neu khong se chi con mot soi chi */
function doDang(g, cham) {
  const p = g.attributes.position.array, mk = g.attributes.mk.array, m = p.length / 9, S_ = new Float32Array(m), c = g.boundingBox.getCenter(V(0, 0, 0)), M = []; let s = 0; for (let i = 0; i < m; i++) { const o = i * 9; _a.set(p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2]); _b.set(p[o + 6] - p[o], p[o + 7] - p[o + 1], p[o + 8] - p[o + 2]); s += _a.cross(_b).length() / 2; S_[i] = s; }
  const n = 6000, r = ngauN(); for (let k = 0, i = 0; k < n; k++) { const t = (k + .5) / n * s; while (i < m - 1 && S_[i] < t) i++; const o = i * 9, u = Math.sqrt(r()), w = r(), a = 1 - u, b = u * (1 - w), d = u * w; _a.set(p[o + 3] - p[o], p[o + 4] - p[o + 1], p[o + 5] - p[o + 2]); _b.set(p[o + 6] - p[o], p[o + 7] - p[o + 1], p[o + 8] - p[o + 2]); const v = CK.H.vl[mk[i * 12]] || [0, .5, .5, .5], mau = /^Bien (do|trang|den|xanh|vang)|LED|kinh/i.test(v[0]) ? 4 : 2 * (max(v[1], v[2], v[3]) - min(v[1], v[2], v[3]));   /* mat bien bao, den, son mau dang xem hon mat thep tron */
    M.push([V(p[o] * a + p[o + 3] * b + p[o + 6] * d, p[o + 1] * a + p[o + 4] * b + p[o + 7] * d, p[o + 2] * a + p[o + 5] * b + p[o + 8] * d), _a.cross(_b).normalize().multiplyScalar(s / n * (1 + mau)).clone(), /^Bien /.test(v[0])]); }
  let R0 = 0; for (const x of M) R0 = max(R0, x[0].distanceTo(c)); R0 = max(R0, .005); let q = null, d = 1e9; if (cham) for (const x of M) { const l = x[0].distanceTo(cham); if (l < d) { d = l; q = x[0]; } } q ||= M[0][0];
  /* ti le be mat tren hinh tron bao quanh: duoi nguong la qua manh, thu hep dan quanh cho cham */
  let R1 = R0, tam = c, L = M; for (;;) { const dt = L.length * s / n / 4 / (PI * R1 * R1); if (dt > (R1 == R0 ? .012 : .042) || L.length < 90 || R1 < .02) break; R1 *= .8; tam = q; L = M.filter(x => x[0].distanceTo(q) < R1); }
  const doan = R1 < R0; if (!doan) { const b = max(1, m * 3 / 1500 | 0); L = L.filter((_, i) => i % 4 == 0); tam = c; for (let i = 0; i < m * 3; i += b) L.push([V(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), null]); const x = [0, 1, 2].flatMap(j => { let a = 0, b = 0; for (let i = 1; i < m * 3; i++) { if (p[i * 3 + j] < p[a * 3 + j]) a = i; if (p[i * 3 + j] > p[b * 3 + j]) b = i; } return [a, b]; }); for (const i of x) L.push([V(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), null]); }
  const D = { doan, R: R1, tam: V(0, 0, 0), L: L.map(x => x[0]), F: L.filter(x => x[1]).map(x => x[1]) }; if (doan) D.tam.copy(q); else D.tam.copy(c); D.F = D.F.filter((_, i) => i % max(1, D.F.length / 300 | 0) == 0); D.he = (doan ? L.length * s / n : s) / D.F.length / (s / n);
  let t = V(.3, .5, .81); const h = V(0, 0, 0); for (const v of D.L) h.add(v); h.multiplyScalar(1 / D.L.length); for (let k = 0; k < 14; k++) { const w = V(0, 0, 0); for (const v of D.L) { _a.copy(v).sub(h); w.addScaledVector(_a, _a.dot(t)); } if (w.lengthSq() < 1e-14) break; t.copy(w).normalize(); } D.truc = t; /* bien bao: mat truoc la phia lop son nam ngoai tam thep */ { const A = M.filter(x => x[2]), B = M.filter(x => !x[2]); if (A.length > 20 && B.length > 20) { const n = A[0][1].clone().normalize(), tb = L => L.reduce((s, x) => s + _a.copy(x[0]).sub(c).dot(n), 0) / L.length, k = tb(A) - tb(B); if (abs(k) > 1e-4) D.truoc = n.multiplyScalar(Math.sign(k)); } } let a = 0, b = 0; for (const v of D.L) { _a.copy(v).sub(h); const x = _a.dot(t); a += x * x; b += _a.lengthSq() - x * x; } D.thuon = Math.sqrt(a / max(b, 1e-9)); return D;
}
/* phan man hinh con trong, tru bang thong tin va nut hien lai */
function oTrong() { const w = KW(), h = KH(), b = $('#bang'), co = document.body.classList.contains('tm') && b.offsetWidth, l = ngang(); return !co ? [16, 66, w - 16, h - 20] : l ? [14, 56, w - b.offsetWidth - 24, h - 14] : hep() ? [14, 66, w - 14, h - b.offsetHeight - 30] : [b.offsetWidth + 48, 72, w - 28, h - 28]; }
/* dat may quay theo huong d sao cho cau kien vua khit o trong; tra ve tam, khoang cach, phan man hinh da lap */
function vuaKhung(D, d, o, lan = 7) {
  const f = Math.tan(cam.fov * PI / 360), tv = f * (o[3] - o[1]) / KH() * .95, th = f * (o[2] - o[0]) / KH() * .95, r = V(0, 1, 0).cross(d); r.lengthSq() < 1e-6 ? r.set(1, 0, 0) : r.normalize(); const u = d.clone().cross(r), c = D.tam.clone(); let k = 0, W_ = 0, H_ = 0;
  for (let n = 0; n < lan; n++) { k = 0; for (const v of D.L) { _a.copy(v).sub(c); const z = _a.dot(d); k = max(k, abs(_a.dot(r)) / th + z, abs(_a.dot(u)) / tv + z); } let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const v of D.L) { _a.copy(v).sub(c); const z = max(k - _a.dot(d), 1e-4), x = _a.dot(r) / z / th, y = _a.dot(u) / z / tv; x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } W_ = (x1 - x0) / 2; H_ = (y1 - y0) / 2; if (n < lan - 1) c.addScaledVector(r, (x0 + x1) / 2 * k * th).addScaledVector(u, (y0 + y1) / 2 * k * tv); }
  return { c, k, W_, H_, th, tv };
}
/* thu nhieu huong nhin, chon huong thay to, ro, du sang va gan huong dang dung */
function chonHuong(D, h0, o) {
  let nhat = null; const L = D.L; if (L.length > 240) D.L = L.filter((_, i) => i % Math.ceil(L.length / 220) == 0);
  for (let i = 0; i < 20; i++) for (const e of [.1, .3, .55, .85, 1.2]) { const a = i * PI / 10, d = V(cos(e) * cos(a), sin(e), cos(e) * sin(a)), q = vuaKhung(D, d, o, 3); let s = 0, sg = 0; for (const n of D.F) { const k = n.dot(d); if (k > 0) { s += k; sg += k * max(0, n.dot(G.sd.value) / (n.length() || 1)); } }
    const phu = min(1, s * D.he / (4 * q.th * q.tv * q.k * q.k)), chech = Math.sqrt(max(0, 1 - d.dot(D.truc) ** 2)), diem = (.15 + Math.sqrt(phu)) * (.5 + .5 * min(1, q.W_ * q.H_)) * (1 + .12 * d.dot(h0)) * (.85 + .25 * (s ? sg / s : 0)) * (D.thuon > 3 ? .3 + .7 * min(1, chech / .5) : 1) * (e > 1 ? .8 : e < .2 ? .9 : 1) * (D.truoc ? 1 + .8 * d.dot(D.truoc) : 1); if (!nhat || diem > nhat[0]) nhat = [diem, d]; }
  D.L = L; return nhat[1];
}
function datO(o) { RI.x = KW() / 2 - (o[0] + o[2]) / 2; RI.y = KH() / 2 - (o[1] + o[3]) / 2; }
async function xemRieng(e) {
  if (!(e > 0) || RI.on || !CK.M.has(e)) return; if (CK.chon != e) chonCK(e); batTQ(false); const lan = RI.lan = (RI.lan || 0) + 1, cham = CK.diem?.clone(), hen = setTimeout(() => $('#taiR').hidden = false, 250); let g;
  try { g = await Promise.race([luoiDu(e), new Promise((_, r) => setTimeout(r, 6000))]); } catch { g = luoiRieng(e); } clearTimeout(hen); $('#taiR').hidden = true; if (lan != RI.lan || RI.on || CK.chon != e || !g.attributes.position.count) return; const h0 = cam.position.clone().sub(dk.target), goc = CK.M.get(e)[0][0];
  RI.cu = { p: cam.position.clone(), q: (bay ? bay.d : dk.target).clone(), a: dk.maxPolarAngle, n: dk.minDistance, f: dk.maxDistance, lop: cam.layers.mask, mc: G.mc.value, near: cam.near, gio: null, tv: [trVl.color.clone(), trVl.groundColor.clone()] }; if (bay) RI.cu.p = bay.b.clone(); bay = null; RI.goc = goc;
  /* dem hoac mua thi muon anh sang ban ngay de nhin cho ro, luc hien lai se tra ve nhu cu */
  if (G.dem.value > .01 || G.mua.value > 0 || muaD || gioD != null || gio < 7 || gio > 16.8) { RI.cu.gio = gioD ?? gio; RI.cu.mua = muaD; gioD = gioM = null; G.mua.value = muaD = 0; datGio(9); }
  const m = RI.m = new T.Mesh(g, goc.material); m.castShadow = !NHE; m.receiveShadow = !NHE; m.layers.set(3); S.add(m); if (g.attributes.position.count < 90000) { const l = new T.LineSegments(new T.EdgesGeometry(g, 30), mNet); l.layers.set(3); m.add(l); } for (const o of S.children) if (o.isLight) o.layers.enableAll(); trVl.layers.enableAll(); RI.on = true; G.mc.value = mcTrong; cam.layers.set(3); bongCu = null;
  document.body.classList.add('rieng'); napCK(e); RI.tam = null; RI.D = doDang(g, cham); const o = oTrong(); datO(o); const d = chonHuong(RI.D, h0.clone().normalize(), o), q = vuaKhung(RI.D, d, o), k = RI.k = q.k; mCK.uniforms.bm.value = min(.9, RI.D.R * .12); for (const c of [trVl.color, trVl.groundColor]) c.lerp(_m.setScalar(c.r * .25 + c.g * .6 + c.b * .15), .8);   /* bot anh xanh cua troi */
  Object.assign(dk, { maxPolarAngle: PI, minDistance: k * .12, maxDistance: k * 6 }); RI.tam = q.c.clone(); cam.near = min(.4, k * .02); cam.updateProjectionMatrix(); const b = q.c.clone().addScaledVector(d, k), a = q.c.clone().add(h0.setLength(k).lerp(b.clone().sub(q.c), .55).setLength(k * 2.1)); cam.position.copy(a); dk.target.copy(q.c); cam.lookAt(q.c); bay = { a, b, c: q.c.clone(), d: q.c.clone(), t: giam() ? 1 : 0, s: .75, n: 0 }; cao_.x = RI.x; cao_.y = RI.y; $('#bRa').focus({ preventScroll: true }); ban = 3;
}
/* doi co man hinh, an hoac hien bang: dat lai cho vua */
function vuaLai() { if (!RI.on) return; const o = oTrong(); datO(o); const c = cam.position.clone().sub(dk.target).normalize(), q = vuaKhung(RI.D, c, o); RI.k = q.k; bay = { a: cam.position.clone(), b: q.c.clone().addScaledVector(c, q.k), c: dk.target.clone(), d: q.c, t: 0, s: .45, n: 0 }; ban = 3; }
function boRieng() {
  RI.lan = (RI.lan || 0) + 1; if (!RI.on) return; const c = RI.cu; RI.on = false; S.remove(RI.m); RI.m.geometry.dispose(); RI.m.children.forEach(l => l.geometry.dispose()); RI.m = null; G.mc.value = c.mc; cam.layers.mask = c.lop; cam.near = c.near; cam.updateProjectionMatrix(); mCK.uniforms.bm.value = .9; dk.maxPolarAngle = c.a; dk.minDistance = c.n; dk.maxDistance = c.f;
  bay = null; cam.position.copy(c.p); dk.target.copy(c.q); cam.lookAt(c.q); cao_.x = 0; document.body.classList.remove('rieng'); trVl.color.copy(c.tv[0]); trVl.groundColor.copy(c.tv[1]); if (c.gio != null) { G.mua.value = muaD = c.mua; datGio(c.gio); } bongCu = null; if (NHE) locGan(true); if (CK.chon > 0) napCK(CK.chon); ban = 3;
}
$('#bRa').onclick = boRieng;
/* cham dup: lan dau chon cau kien, bang co the hien ngay duoi ngon tay nen phai nghe tren ca trang */
{ let t = null, chan = 0; const xy = e => XN && e.isTrusted && e.target != cv ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]; let d0 = null;
  addEventListener('pointerdown', e => d0 = e.isPrimary && e.button == 0 ? [...xy(e), e.timeStamp] : null, true);   /* gio cham that, khong phai gio xu ly: may yeu xu ly tre van nhan ra cham dup */
  addEventListener('pointerup', e => { if (XN && e.isTrusted && e.target == cv || !d0) return; const [x, y] = xy(e), n = e.timeStamp; if (hypot(x - d0[0], y - d0[1]) > 9 || n - d0[2] > 450) return t = null;
    if (t && n - t[2] < 420 && hypot(x - t[0], y - t[1]) < 32 && (e.target == cv || t[3] > 0 && $('#bang').contains(e.target))) { const k = t[3]; t = null; chan = RI.luc = performance.now();   /* khong chan su kien, bo quay canh can biet ngon tay da nhac len */ if (RI.on) boRieng(); else if (k > 0) xemRieng(k); return; }
    t = e.target == cv ? [x, y, n, RI.on ? 0 : chamTai(x, y)] : null; RI.o = t; if (t && t[3] > 0) luoiDu(t[3]).catch(() => { }); }, true);   /* cham lan dau thi nap san, cham lan hai la co ngay */
  addEventListener('click', e => { if (performance.now() - chan < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); }


/* ================= may tinh: xem ngay bang vat lieu nhe, vat lieu day du dich ngam roi thay vao ================= */
let dangDich = false;
function hienNhanh() {
  const D = [], N = new Map(); dangDich = true; R.compile(S, cam); const cho = [...R.info.programs];
  S.traverse(o => { const k = o.material?.userData?.nhanh; if (!k) return; if (!N.has(o.material)) N.set(o.material, vatLieuNhe(...k)); D.push([o, o.material]); }); for (const [o, m] of D) o.material = N.get(m); banDoDen(); S.add(trVl); trVl.layers.enableAll(); $('#lam').hidden = false; const t0 = performance.now();
  const xem = () => { if (performance.now() - t0 < 90000 && !cho.every(p => p.isReady())) return setTimeout(xem, 60);
    /* chup khung hinh cu phu len roi mo dan, de luc thay khong bi giat mau */
    const p = document.createElement('canvas'); p.id = 'phu'; p.width = cv.width; p.height = cv.height; veKhung(); p.getContext('2d').drawImage(cv, 0, 0); cv.after(p);
    for (const [o, m] of D) o.material = m; if (RI.on) RI.m.material = RI.goc.material; S.remove(trVl); for (const m of N.values()) m.dispose(); G.nen.value?.dispose(); G.nen.value = null; veKhung(); dangDich = false; ft = 16; dem = 0; ftCu = 0; ban = 3; $('#lam').hidden = true; requestAnimationFrame(() => requestAnimationFrame(() => { p.style.opacity = 0; setTimeout(() => p.remove(), 900); })); };
  xem.t = setTimeout(xem, 200);
}

/* ================= dien thoai: do suc may ngay sau man hinh cho, chon muc ve vua suc roi moi mo ================= */
/* px: do net luc dang xoay (diem anh tren moi don vi man hinh), ct: chi tiet nho cua nha con ve trong khoang cach nay (m), xe: phan xe con chay, la: cum cay thap. Dung tay thi muc nao cung ve lai net het co */
const MUC = [{ px: 2.25, ct: 1e9, xe: 1, la: 1 }, { px: 1.9, ct: 1e9, xe: 1, la: 1 }, { px: 1.6, ct: 250, xe: 1, la: 1 }, { px: 1.4, ct: 140, xe: .8, la: 1 }, { px: 1.25, ct: 80, xe: .6, la: 0 }, { px: 1, ct: 20, xe: .4, la: 0 }]; let muc = 2;
function datMuc(k) {
  muc = kep(k, 0, MUC.length - 1); const m = MUC[muc]; let n = 0; for (const [o, L] of xe) n += o.count = Math.ceil(L.length * m.xe); xeM.count = xeD.count = n; coNhe(); locGan(true); ban = 3;
}
function locGan(ep) {
  if (RI.on) return; const m = MUC[muc], p = cam.position, thap = p.y < 45; if (!ep && locGan.p && locGan.p.distanceToSquared(p) < 9) return; (locGan.p ||= V(0, 0, 0)).copy(p);
  for (const o of S.children) if (o.userData.ct) { const b = o.boundingSphere; o.visible = b.center.distanceTo(p) - b.radius < m.ct; } else if (o.userData.g == 5) o.visible = thap && !!m.la;   /* nhin tu cao thi bo cum cay thap trong dao, khong con thay ro */
}
async function doSuc() {
  const g = R.getContext(), x = new Uint8Array(4), do_ = async k => { datMuc(k); veKhung(); await nghi(); let t = 1e9; for (let i = 0; i < 4; i++) { const t0 = performance.now(); veKhung(); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, x); t = min(t, performance.now() - t0); await nghi(); } return t; };
  const cu = nho_.doc('ntd-muc2'), k0 = cu == null ? 2 : +cu, kq = [[k0, await do_(k0)]]; let t = kq[0][1];
  if (t < 15) while (muc > 0) { const k = muc; t = await do_(k - 1); kq.push([k - 1, t]); if (t > 22) { datMuc(k); break; } if (t > 15) break; } else while (t > 28 && muc < MUC.length - 1) { t = await do_(t > 60 ? muc + 2 : muc + 1); kq.push([muc, t]); }
  nho_.ghi('ntd-muc2', muc); doSuc.kq = kq;
}

/* ================= chay ================= */
let truoc = 0, ft = 16, dem = 0, veL = 0, ftCu = 0, khoa = 0, khoaLen = 0;
function khung(n) {
  requestAnimationFrame(khung); const dt = min(.06, (n - truoc) / 1000), tho = n - truoc; truoc = n; chayTQ(dt); lechHinh(dt); const d = diChuyen(dt); chayXe(dt); chuyenTroi(dt); chayAm(dt); if (coXe && !RI.on && !document.hidden) ban = max(ban, 1); if (d) ban = max(ban, 2); const yen = NHE && !canVe && !d && !TQ.on && ban < 2 && gioD == null && G.mua.value == muaD; if (!canVe && (ban <= 0 && n - veL < 90 && !(yen && TINH.n < TINH.N) || NHE && !d && !TQ.on && n - veL < 30)) return; if (ban > 0) ban--; G.t.value += min(.1, (n - veL) / 1000); const lt = n - veL; veL = n; yen ? veYen() : veKhung();
  datNhan(); datMat(); const x = $('#toi'); if (x) { const s = kep(X_((cam.position.x + dk.target.x) / 2 + 320), 0, 1000); x.setAttribute('x1', s); x.setAttribute('x2', s); }
  /* dien thoai: may nong len hoac dang ban viec khac lam khung hinh cham thi ha them mot muc, nho cho lan mo sau. Chi do luc dang xoay */
  if (NHE) { locGan(); if (lt < 600 && !document.hidden && (d || TQ.on)) { ft = ft * .93 + lt * .07; if (++dem > 50) { dem = 0; if (ft > 36 && n > khoa && muc < MUC.length - 1) { datMuc(ft > 80 ? muc + 2 : muc + 1); nho_.ghi('ntd-muc2', muc); khoa = n + 6000; ft = 30; } } } if (canVe) veKhung(); return; }
  if (NHE && ft > 48 && tiLe <= .55 && coXe && n > 15000 && dem > 40) { coXe = false; for (const [o] of xe) o.visible = false; xeM.visible = false; xeD.visible = false; }   /* da giam net ma van cham: bo xe */
  if (lt < 600 && !dangDich && !document.hidden) { ft = ft * .93 + lt * .07; if (++dem > 45) { dem = 0; if (ftCu && ft > ftCu * .88) { tiLe = min(1, tiLe + .15); khoa = n + 60000; ftCu = 0; coKhung(); }   /* giam net ma khong nhanh hon thi tra lai */
      else if (ft > 30 && tiLe > .55 && n > khoa) { ftCu = ft; khoaLen = n + 60000; tiLe = max(.5, tiLe - (ft > 60 ? .3 : .15)); coKhung(); } else if (ftCu = 0, ft < 17.5 && tiLe < 1 && n > khoaLen) { tiLe = min(1, tiLe + .1); coKhung(); } } }
  if (canVe) veKhung();
}
(async () => {
  try {
    await bao('Đang giải nén mô hình', .15); const [H, B] = await docMoHinh(NHE && $('#mhn') ? '#mhn' : '#mh'), [Q, QB] = await docMoHinh(NHE && $('#cqn') ? '#cqn' : '#cq'), nen0 = H.vl.length; H.vl.push(...VL_NEN); G.vl.value = bangVL(H.vl); const m1 = vatLieu(false), m2 = vatLieu(true); let tg = 0;
    for (let i = 0; i < H.hinh.length; i++) {
      const h = H.hinh[i]; if (h.g == 7) continue; const g = luoi(h, B), m = h.g == 5 ? m2 : m1; let o; if (h.n) { o = new T.InstancedMesh(g, m, h.n); const t = new Float32Array(B.slice(h.t, h.t + 48 * h.n).buffer), M = new T.Matrix4(); for (let k = 0; k < h.n; k++) { const a = t.subarray(k * 12, k * 12 + 12); M.set(...a, 0, 0, 0, 1); o.setMatrixAt(k, M); } o.userData.e = new Uint16Array(B.slice(h.e, h.e + 2 * h.n).buffer); } else o = new T.Mesh(g, m);
      o.castShadow = h.g != 7 && !(NHE && (h.g == 5 || h.g == 1)); o.receiveShadow = true; o.matrixAutoUpdate = false; o.userData.g = h.g; S.add(o); tg += h.ni / 3 * (h.n || 1); if (i % 24 == 0) await bao('Đang dựng cầu và đường', .3 + .45 * i / H.hinh.length);
    }
    await bao('Đang dựng phố xá xung quanh', .76); tg += await canhQuan(Q, QB, nen0, m1); lapDen(H.doc); lapCK(H); if (NHE) { banDoDen(); hoanThienNhe(); chiaLop(); } R.setClearColor(NHE ? new T.Color().setRGB(.655, .725, .775) : new T.Color().setRGB(.30, .385, .46), 1); banDo(); if (!hep()) { batTat('tm', true); batTat('bd', true); } { const o = new ResizeObserver(() => { cao_.day = $('#day').offsetHeight; cao_.bang = $('#bang').offsetHeight; document.body.style.setProperty('--day', cao_.day + 'px'); }); o.observe($('#day')); o.observe($('#bang')); } await bao('Đang chiếu sáng', .88); coKhung(); { let hen; addEventListener('resize', () => { coKhung(); clearTimeout(hen); hen = setTimeout(() => { coKhung(); vuaLai(); }, 350); }); }   /* trinh duyet dien thoai bao kich thuoc hai lan khi xoay */ if (hep()) thuGon(true); matCat(H.doc); G.mua.value = +(HS.get('mua') || 0) ? 1 : 0; datMua(G.mua.value); datGio(+(HS.get('gio') || 8.6)); den(+(HS.get('goc') || 0), 0); diChuyen(0); R.setRenderTarget(NHE ? null : rt); const ngam = !NHE && !HS.has('cho') && R.extensions.has('KHR_parallel_shader_compile'); if (!ngam) $('#cho').classList.add('dich'); await bao('Đang chuẩn bị hình ảnh, mất vài giây', .97); if (ngam) hienNhanh(); else await R.compileAsync(S, cam);   /* dung khung dich cua anh, neu khong moi chuong trinh ve bi dich hai lan */
     veKhung(); await nghi(); if (NHE) { await bao('Đang chỉnh cho vừa sức máy', .98); await doSuc(); } else veKhung();
    for (const [b, l] of [['#bTM', 'tm'], ['#bBD', 'bd']]) $(b).onclick = () => batTat(l, !document.body.classList.contains(l)); $('#bTen').onclick = () => { hienTen = !hienTen; $('#bTen').setAttribute('aria-pressed', hienTen); datNhan(); ban = 2; }; $('#h').oninput = e => { gioD = gioM = null; datGio(+e.target.value); }; $('#bNgay').onclick = () => toiGio(8.6); $('#bDem').onclick = () => toiGio(19.5); $('#bMua').onclick = () => datMua(!muaD); $('#bAm').onclick = () => { batAm(!AT.on); nho_.ghi('ntd-am', AT.on ? null : '0'); }; $('#bTQ').onclick = () => batTQ(!TQ.on); $('#bXn').onclick = xoay; $('#bGon').onclick = () => thuGon(!document.body.classList.contains('gon')); $('#truoc').onclick = () => den(vi - 1); $('#sau').onclick = () => den(vi + 1); $('#bAn').onclick = $('#bHien').onclick = () => document.body.classList.toggle('an'); $('#bTo').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    $('#bAnh').onclick = () => { veKhung(); cv.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'Nut-giao-Nga-Tu-Dinh.jpg'; a.click(); }, 'image/jpeg', .93); };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (NHE) { giuCo = true; nho_.ghi('ntd-dangmo', '1'); } const b = document.createElement('button'); b.textContent = 'Mở lại mô hình'; b.onclick = () => location.reload(); $('#cho').classList.remove('xong'); $('#tt').replaceChildren('Máy đã tạm ngắt phần đồ họa, thường do thiếu bộ nhớ.', b); });
    window.UD = { RI, xemRieng, boRieng, TINH, veYen, datMuc, doSuc, muc: () => muc, cao_, lechHinh, AT, TQ, DEN, batTQ, batAm, chayTQ, datMua, toiGio, chuyenTroi, chayXe, coKhung, CK, chamTai, chonCK, boChon, timCK, tin, hinhCK, TM, GN, cd, R, S, cam, dk, G, H, tg, veKhung, datGio, den, nhin: (p, q) => { bay = null; cam.position.copy(W(...p)); dk.target.copy(W(...q)); dk.update(); veKhung(); }, buoc: (t, n = 60) => { for (let i = 0; i < t * n; i++) diChuyen(1 / n); veKhung(); return cam.position.toArray().map(x => +x.toFixed(1)); }, ve: () => R.info.render };
    await bao('Sẵn sàng', 1); setTimeout(() => giuCo || nho_.ghi('ntd-dangmo', null), 6000); requestAnimationFrame(n => { truoc = veL = n; khung(n); }); $('#cho').classList.add('xong');
  } catch (e) { console.error(e); $('#tt').innerHTML = '<span id="loi"></span>'; $('#loi').textContent = 'Không mở được mô hình: ' + e.message + '. Hãy thử trình duyệt Chrome hoặc Edge bản mới.'; }
})();
