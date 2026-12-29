// The Aura screen. It shows what Home Assistant has: a new device gets its own tile by itself.
const NAV = [['Aura home','M4 11l8-7l8 7v9H4zM10 20v-6h4v6',''],['Rooms','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z','/home/overview'],['Energy','M13 2L5 14h6l-1 8l8-12h-6z','/energy'],['Security','M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3','/security']];
const POS = [['4%','14%'],['54%','12%'],['48%','36%'],['74%','8%']];
const LINES = ['M110 108L195 188M480 100L405 232','M480 205L686 304M730 80L762 304'];
const MODES = {
Lux:[-90,'#FFB547','Your everyday mode.',110,4,'M12 8a4 4 0 1 0 0 8a4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M5 19l1.4-1.4M17.6 6.4L19 5'],
Serenity:[30,'#C08CFF','Soft and quiet.',207,172,'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],
Away:[150,'#3CC0FF','While you are out.',13,172,'M14 4h5v16h-5M4 12h10M10 8l4 4l-4 4']};
const ic = (d, s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CSS = `:host{display:block}*{box-sizing:border-box}
main{min-height:calc(100vh - var(--none,0px));padding:28px clamp(16px,2.6vw,36px) 36px;background:radial-gradient(90% 420px at 50% 0,#2C383D,#0A0E10 70%,#050708) #050708;color:#F4F6F7;font:400 16px/1.35 Outfit,system-ui,sans-serif}
h1,h2,p{margin:0;font-weight:500}h1{font-size:30px}h2{font-size:24px}p{color:#AEB8BC;font-weight:400}
.row{display:flex;flex-wrap:wrap;gap:20px;align-items:stretch}
nav{flex:1 1 74px;min-width:0;align-self:flex-start;padding:8px;border-radius:37px;border:1px solid #ffffff2e;background:linear-gradient(#14191B,#2A3033 50%,#101416);display:flex;flex-wrap:wrap;justify-content:center;gap:10px}
nav button{width:56px;height:56px;border-radius:28px;border:1px solid transparent;background:none;color:#AEB8BC;display:grid;place-items:center}
nav button[aria-current]{border-color:#ffffff59;background:linear-gradient(#0B0F11 40%,#14678F);color:#fff}
.col{flex:999 1 560px;min-width:0;display:flex;flex-direction:column;gap:20px}
header{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 24px}
section{min-width:0;border-radius:26px;border:1px solid #ffffff26;background:linear-gradient(140deg,#3B4245,#171C1F 30%,#0C1012 72%,#1D2326);padding:22px 24px 24px;display:flex;flex-direction:column;gap:14px}
button{font:500 16px Outfit,system-ui,sans-serif;color:#F4F6F7;cursor:pointer;padding:0}button:disabled{cursor:default}
button:focus-visible{outline:3px solid #3CC0FF;outline-offset:2px}
.pill{min-height:48px;padding:0 6px;border-radius:24px;border:1px solid #ffffff33;background:#0B0F11;transition:background .15s}.pill:hover{background:#20282C}.pill:active{background:#14678F}
button{transition:transform .12s,background .15s,box-shadow .15s}button:not(:disabled):active{transform:scale(.93)}.pill[aria-pressed=true]{background:#14678F;border-color:#3CC0FF}.wait{animation:pulse .7s infinite alternate}@keyframes pulse{to{opacity:.55}}
#car,.lit{transition:opacity .5s,transform .8s}.away #car{opacity:0;transform:translateX(-160px)}main::before{content:"";position:absolute;inset:0 0 auto;height:420px;pointer-events:none;background:radial-gradient(60% 100% at 50% 0,var(--tint,#0000),#0000);opacity:.22;transition:opacity .5s}main{position:relative}.row{position:relative}
.blades{transform-origin:110px 92px;animation:spin var(--sp,1.2s) linear infinite paused}.run .blades{animation-play-state:running}@keyframes spin{to{transform:rotate(360deg)}}.head{transform-origin:110px 92px}.swing .head{animation:sway 3s ease-in-out infinite alternate}@keyframes sway{from{transform:translateX(-16px) scaleX(.82)}to{transform:translateX(16px) scaleX(.82)}}
.lamp{background:none;border:0;display:block;width:100%}.lamp:active{transform:none!important}.hint{font-size:15px;margin:-6px 0 12px}@media(prefers-reduced-motion:reduce){.blades,.swing .head,.wait{animation:none}}
.house{flex:3 1 540px;padding:0;overflow:hidden;gap:0}.pic{position:relative;aspect-ratio:16/9}.pic>svg{display:block;width:100%;height:100%}.glow{transition:opacity .3s}
.pin{position:absolute;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid #ffffff4d;background:#07090A;display:flex;align-items:center;gap:8px;white-space:nowrap}
.pin i{width:10px;height:10px;border-radius:5px}[hidden]{display:none!important}
.disc{flex:none;width:50px;height:50px;border-radius:25px;border:1px solid #ffffff33;display:grid;place-items:center}
.guard{padding:16px 22px;display:flex;align-items:center;gap:16px}.guard h2{font-size:20px}.guard .disc{background:linear-gradient(#0B0F11 45%,#27434F)}
.areas{flex:1 1 270px;padding:22px 20px;gap:10px}
.area{min-height:66px;padding:6px 16px 6px 7px;border-radius:33px;border:1px solid #ffffff33;background:#0B0F11;display:flex;align-items:center;gap:12px;text-align:left;font-weight:400;width:100%}
.area b{display:block;font-size:17px;line-height:1.2;font-weight:400}.area small{font-size:15px;color:#AEB8BC}
.area[aria-pressed=true]{border-color:#A45CFF;background:linear-gradient(90deg,#8E45EE,#5E12C4)}.area[aria-pressed=true] small{color:#F0E4FF}.area[aria-pressed=true] .disc{background:#ffffff2e!important}
.nls{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.norm{flex:1 1 100%}.nl.area[aria-pressed=true]{border-color:#FFB547;background:linear-gradient(90deg,#5A3A0C,#2A1D0A)}.nl.area[aria-pressed=true] .disc{background:#FFB547!important;color:#0B0F11}.nl.area[aria-pressed=true] small{color:#FFE2B0}
.none{background:none;border-color:#ffffff1a}.foot{margin-top:auto;padding:12px 4px 0;font-size:15px}
.mode{flex:1 1 320px;padding:22px 8px 24px;align-items:center}.mode h2{align-self:stretch;padding:0 16px}.dial{position:relative;width:300px;height:272px}.dial>svg{position:absolute;inset:0}
.dial div{position:absolute;left:80px;top:112px;width:140px;text-align:center;color:#AEB8BC}.dial strong{display:block;font-size:30px;font-weight:500;line-height:1.1;color:#F4F6F7}
.dial button{position:absolute;width:80px;height:80px;border-radius:40px;border:5px solid #0C1012;background:#2A3135;font-size:15px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}.mode p{text-align:center;padding:0 16px}
.fan{flex:2 1 380px}.fan>svg{margin:auto}.btns{display:flex;flex-wrap:wrap;gap:10px}.btns .pill{flex:1 1 92px}
.lbl{display:flex;justify-content:space-between;font-size:17px;margin-bottom:-4px}.step{grid-template-columns:56px 1fr 56px;gap:14px}
dialog .lit{transition:opacity .12s linear}input[type=range]{--v:50%;appearance:none;-webkit-appearance:none;width:100%;height:48px;margin:0;background:none;cursor:pointer;touch-action:none}input[type=range]:focus-visible{outline:3px solid #3CC0FF;border-radius:24px}
input::-webkit-slider-runnable-track{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--c,#FFB547) var(--v),#2A3135 var(--v))}input::-moz-range-track{height:14px;border-radius:7px;background:linear-gradient(90deg,var(--c,#FFB547) var(--v),#2A3135 var(--v))}
input::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-9px;border-radius:16px;background:#fff;border:0;box-shadow:0 2px 8px #0009}input::-moz-range-thumb{width:32px;height:32px;border-radius:16px;background:#fff;border:0;box-shadow:0 2px 8px #0009}
dialog{width:min(420px,calc(100vw - 32px));max-height:calc(100vh - 32px);overflow:auto;padding:0;border:1px solid #ffffff40;border-radius:28px;background:linear-gradient(140deg,#3B4245,#171C1F 30%,#0C1012 72%,#1D2326);color:#F4F6F7;font:400 16px/1.35 Outfit,system-ui,sans-serif}dialog::backdrop{background:#000000b3}
.pop{padding:22px 24px 24px;display:flex;flex-direction:column;gap:14px}.pop header{flex-wrap:nowrap;align-items:flex-start}.x{flex:none;width:48px}.hint{text-align:center;margin:0}.two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.step{display:grid;grid-template-columns:88px 1fr 88px;align-items:center;text-align:center;font-size:17px}.step .pill{font-size:30px;min-height:56px;border-radius:28px;line-height:1}
.tiles .area[aria-pressed=true]{border-color:#3CC0FF;background:linear-gradient(90deg,#0F4A66,#0B2533)}.tiles .area[aria-pressed=true] .disc{background:#3CC0FF!important;color:#0B0F11}.tiles .area[aria-pressed=true] small{color:#CDEBFA}
.area>span:nth-child(2){min-width:0;flex:1}.area b,.area small{overflow:hidden;text-overflow:ellipsis}.new{flex:none;font-size:14px;font-weight:500;padding:3px 10px;border-radius:12px;background:#A45CFF;color:#0B0F11}
.fresh{animation:fresh 1.1s ease-in-out 4 alternate}@keyframes fresh{to{box-shadow:0 0 0 4px #A45CFF99}}@media(prefers-reduced-motion:reduce){.fresh{animation:none;box-shadow:0 0 0 3px #A45CFF}}
.big{display:grid;place-items:center;height:130px}.big span{width:104px;height:104px;border-radius:52px;display:grid;place-items:center;border:1px solid #ffffff33;background:#0B0F11}.big.on span{background:linear-gradient(#0B0F11 30%,#14678F);border-color:#3CC0FF}
.chips{display:flex;flex-wrap:wrap;gap:10px}.chips .pill{flex:1 1 104px;padding:0 10px}.sl{display:grid;gap:14px}.menu{flex:none;width:48px;margin-right:4px}.hd{display:flex;align-items:center;gap:8px}.msg{padding:60px 20px;text-align:center}`;
const HOUSE = `<svg viewBox="0 0 800 450" role="img" aria-label="Drawing of a house at night. A light glows for each switch that is on."><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0B1830"/><stop offset="1" stop-color="#2F5277"/></linearGradient><linearGradient id="gnd" x2="0" y2="1"><stop stop-color="#24313B"/><stop offset="1" stop-color="#0C1216"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#FFD48A" stop-opacity=".95"/><stop offset=".35" stop-color="#FF9F45" stop-opacity=".45"/><stop offset="1" stop-color="#FF8A2B" stop-opacity="0"/></radialGradient><linearGradient id="cone" x2="0" y2="1"><stop stop-color="#FFC978" stop-opacity=".6"/><stop offset="1" stop-color="#FFB050" stop-opacity=".05"/></linearGradient></defs>
<rect width="800" height="450" fill="url(#sky)"/><path d="M70 50h.1M250 34h.1M640 40h.1M380 52h.1M545 26h.1" stroke="#DCE8F5" stroke-width="3" stroke-linecap="round"/>
<path d="M0 330C120 280 200 300 330 290S620 270 800 300V370H0z" fill="#152638"/><rect y="360" width="800" height="90" fill="url(#gnd)"/>
<path d="M300 96h310v90H300z" fill="#33404A"/><path d="M286 86h338v12H286zM60 172h274v14H60z" fill="#4B5A65"/><path d="M340 116h110v52H340zM470 116h110v52H470z" fill="#1A2B3D"/><path d="M330 184h310v176H330z" fill="#2A353E"/>
<path d="M480 226h134v104H480z" fill="#1B2D40"/><path d="M547 226v104M480 278h134" stroke="#46545F" stroke-width="3"/><path d="M374 250h62v110h-62z" fill="#6A4529"/><path d="M426 300v22" stroke="#E5C08B" stroke-width="4" stroke-linecap="round"/><path d="M70 186h10v174H70z" fill="#3A4751"/>
<g id="car"><path d="M104 336c0-14 10-20 26-22l26-28c5-5 11-7 19-7h56c9 0 15 3 21 9l22 26c18 2 28 9 28 24v14H104z" fill="#0E1418"/><path d="M162 311l19-21c3-3 6-4 11-4h12v25zM212 286h18c5 0 9 2 12 6l15 19h-45z" fill="#2C4257"/><g fill="#06090B" stroke="#4B5A65" stroke-width="4"><circle cx="146" cy="352" r="15"/><circle cx="258" cy="352" r="15"/></g></g>
<path d="M640 270h160v92H640z" fill="#3A464F"/><path d="M634 262h166v10H634z" fill="#55646F"/><path d="M334 360h140l70 90H250z" fill="#3A464F"/>
<g class="glow"><path d="M185 188h20l80 172H105z" fill="url(#cone)"/><circle cx="195" cy="190" r="70" fill="url(#glow)"/></g><g class="glow"><path d="M395 236h20l50 160H345z" fill="url(#cone)"/><circle cx="405" cy="234" r="76" fill="url(#glow)"/></g><g class="glow"><circle cx="686" cy="306" r="80" fill="url(#glow)"/></g><g class="glow"><circle cx="762" cy="306" r="80" fill="url(#glow)"/></g>
<path d="M185 186h20v5h-20zM396 230h18v6h-18zM682 296h8v20h-8zM758 296h8v20h-8z" fill="#F6E3C2"/><path id="lines" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4"/></svg>`;
const FANPIC = `<svg viewBox="0 0 220 220" width="210" height="210" aria-hidden="true"><path d="M110 118v78" stroke="#8C979C" stroke-width="9"/><ellipse cx="110" cy="203" rx="48" ry="9" fill="#C9D1D4"/><g class="head"><circle cx="110" cy="92" r="84" fill="#0A0D0F" stroke="#DCE2E4" stroke-width="4"/><path class="blades" d="M110 92C92 66 96 30 116 20c22 8 22 44-6 72zM110 92C142 89 171 110 170 132c-18 15-49-3-60-40zM110 92C96 121 63 138 45 125c-4-23 28-41 65-33z" fill="#59666C"/><g fill="none" stroke="#DCE2E466" stroke-width="1.5"><circle cx="110" cy="92" r="66"/><circle cx="110" cy="92" r="48"/><circle cx="110" cy="92" r="30"/></g><circle cx="110" cy="92" r="14" fill="#E9EDEE"/><circle cx="110" cy="92" r="5" fill="#25B7FF"/></g></svg>`;
const LAMP = `<svg viewBox="20 0 280 280" width="100%" height="210" aria-hidden="true"><defs><radialGradient id="lamp"><stop style="stop-color:var(--lc)" stop-opacity=".85"/><stop offset="1" style="stop-color:var(--lc)" stop-opacity="0"/></radialGradient></defs><path d="M160 0v112" stroke="#6F7B80" stroke-width="2.5"/><rect x="150" y="104" width="20" height="28" rx="4" fill="#B9793A"/><ellipse class="lit" cx="160" cy="214" rx="100" ry="62" fill="url(#lamp)"/><path d="M82 204c0-46 34-74 78-74s78 28 78 74z" fill="#0A0C0D" stroke="#5A6468" stroke-width="1.5"/><ellipse cx="160" cy="204" rx="78" ry="13" fill="#2A3135"/><circle cx="160" cy="208" r="13" fill="#5A6468"/><g class="lit"><ellipse cx="160" cy="204" rx="78" ry="13" style="fill:var(--lc)"/><circle cx="160" cy="208" r="13" fill="#FFFDF6"/></g></svg>`;
const BULB = 'M9 18h6M10 21h4M8.5 15a6 6 0 1 1 7 0v1h-7z';
const ICON = { light: BULB, switch: 'M12 3v8M7 6.5a7 7 0 1 0 10 0', fan: 'M12 12C9 7 10 4 13 4s3 4-1 8zM12 12c6-1 8 1 7 3s-5 1-7-3zM12 12c-3 5-6 6-7 3s3-4 7-3z', climate: 'M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0zM12 9v8', cover: 'M4 4h16M5 4v13h14V4M5 8h14M5 12h14M12 17v3', lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3', media_player: 'M7 3h10v18H7zM12 12a3 3 0 1 0 0 5a3 3 0 0 0 0-5M12 7h.1', vacuum: 'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6', binary_sensor: 'M6 21V4h12v17M3 21h18M14 12h.1', sensor: 'M4 18a8 8 0 1 1 16 0M12 18l4-6' };
const CAM = 'M3 8h11v9H3zM14 11.5l6-3v8l-6-3M8 17v3';
const SENSOR = ['temperature', 'humidity', 'carbon_dioxide', 'pm25', 'illuminance', 'power', 'energy'];
const BINARY = ['door', 'window', 'garage_door', 'opening', 'motion', 'occupancy', 'presence', 'moisture', 'smoke', 'gas', 'carbon_monoxide', 'vibration'];
const cap = (s) => s ? s[0].toUpperCase() + s.slice(1).replaceAll('_', ' ') : '';
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const dom = (e) => e.split('.')[0];
const dims = (s) => (s.attributes.supported_color_modes || []).some((m) => m !== 'onoff');
const has = (s, bit) => ((s.attributes.supported_features || 0) & bit) !== 0;
class AuraHomePanel extends HTMLElement {
set hass(h) { this._h = h; if (!this.shadowRoot) this._start(); else if (this._c) this._update(); }
set narrow(v) { this._narrow = v; this._menu(); }
connectedCallback() { this._t = setInterval(() => this._c && this._update(), 30000); }
disconnectedCallback() { clearInterval(this._t); }
async _start() {
this.attachShadow({ mode: 'open' }).innerHTML = `<style>${CSS}</style><main><p class="msg">Opening Aura…</p></main>`;
this._p = {}; this._area = 0;
for (let i = 0; !this._c && i < 30; i++) {
try { this._c = await this._h.callWS({ type: 'aura/config' }); } catch (e) { this.shadowRoot.querySelector('.msg').textContent = 'Aura is still starting. This page opens by itself.'; await new Promise((k) => setTimeout(k, 2000)); }
}
if (!this._c) { this.shadowRoot.querySelector('.msg').textContent = 'Aura did not start. Restart Home Assistant, then open this page again.'; return; }
this._own = this._c.own; this._pick = new Map(this._c.lights.map((l) => [l.entity_id, l.name])); this._build(); this._update();
}
_menu() { const m = this.shadowRoot?.querySelector('.menu'); if (m) m.hidden = !this._narrow; }
_st(e) { const p = this._p[e], s = this._h.states[e]?.state; if (p && p.old !== s) delete this._p[e]; return p && p.old === s ? p.to : s; }
// Everything worth a tile, straight from Home Assistant.
_find() {
const h = this._h, mine = new Set(Object.values(this._own)), lights = [], rest = [];
if (this._own.dimmable_light) lights.push(this._own.dimmable_light);
for (const e of this._pick.keys()) if (h.states[e]) lights.push(e);
for (const [e, s] of Object.entries(h.states)) {
const r = h.entities?.[e], d = dom(e), c = s.attributes.device_class;
if (mine.has(e) || this._pick.has(e) || r?.hidden || r?.entity_category || !ICON[d]) continue;
if (d === 'binary_sensor' && !BINARY.includes(c) || d === 'sensor' && !SENSOR.includes(c)) continue;
(d === 'light' ? lights : rest).push(e);
}
return { lights, rest };
}
_name(e) {
const h = this._h, n = this._pick.get(e); if (n) return n;
if (e === this._own.dimmable_light) return (h.states[e]?.attributes.friendly_name || 'Dimmable light').replace(/^Aura /, '');
const s = h.states[e], f = s?.attributes.friendly_name || e, dv = h.devices?.[h.entities?.[e]?.device_id], up = h.devices?.[dv?.via_device_id];
const twin = Object.values(h.states).some((x) => x.entity_id !== e && x.attributes.friendly_name === f && dom(x.entity_id) === dom(e));
return twin && up ? (up.name_by_user || up.name).trim() + ' ' + f : f;
}
_zone(e) { return this._h.entities?.[e]?.platform === 'aura_camera_lights' && dom(e) === 'switch'; }
_icon(e) { return this._zone(e) ? CAM : ICON[this._pick.has(e) ? 'light' : dom(e)]; }
_held(e) { const h = this._h, d = h.entities[e].device_id; return Object.values(h.entities).some((x) => x.device_id === d && dom(x.entity_id) === 'binary_sensor' && h.states[x.entity_id]?.state === 'on'); }
_word(e) {
const h = this._h, s = h.states[e], v = this._st(e), a = s?.attributes || {}, d = dom(e);
if (!s || v === 'unavailable') return 'Offline'; if (v === 'unknown') return 'Ready';
if (this._zone(e)) return this._held(e) ? 'Lights on' : v === 'on' ? 'Watching' : 'Paused';
if (d === 'light') return v === 'on' ? 'On' + (dims(s) && a.brightness ? ', ' + this._pct(e) + '%' : '') : 'Off';
if (d === 'climate') return v === 'off' ? 'Off' : cap(v) + (a.temperature ? ', set to ' + a.temperature + '°' : '');
if (d === 'cover') return cap(v) + (v === 'open' && a.current_position < 100 ? ', ' + a.current_position + '%' : '');
if (d === 'media_player') return v === 'playing' ? a.media_title || 'Playing' : v === 'off' || v === 'standby' ? 'Off' : 'Nothing playing';
if (d === 'fan') return v === 'on' ? 'On' + (a.percentage ? ', ' + Math.round(a.percentage) + '%' : '') : 'Off';
if (d === 'sensor') return v + ' ' + (a.unit_of_measurement || '');
return h.formatEntityState ? h.formatEntityState(s, v) : cap(v);
}
_lit(e) { const v = this._st(e), d = dom(e); return d === 'climate' ? !['off', 'unavailable', 'unknown'].includes(v) : ['on', 'open', 'opening', 'unlocked', 'playing', 'cleaning'].includes(v); }
_pct(e) { const k = this._keep; if (k && k.e === e && Date.now() < k.t) return k.v; return Math.max(1, Math.round((this._h.states[e]?.attributes.brightness || 0) / 2.55)); }
async _call(e, d, s, data = {}, to) {
const p = to === undefined ? null : this._p[e] = { old: this._h.states[e]?.state, to }; this._err = null; this._update();
try { await this._h.callService(d, s, { entity_id: e, ...data }); } catch (x) { this._err = e; }
if (p) setTimeout(() => { if (this._p[e] === p) { delete this._p[e]; this._update(); } }, this._err ? 0 : 5000);
this._update();
}
// What the pop-up offers for each kind of device.
_ctl(e) {
const s = this._h.states[e], a = s?.attributes || {}, d = dom(e), v = this._st(e), on = this._lit(e), c = { row: [], chips: [], icon: this._icon(e) };
const b = (label, pressed, run, sure) => ({ label, pressed, run, sure }), go = (srv, data, to) => () => this._call(e, d, srv, data, to);
if (this._pick.has(e) || d === 'light') {
c.lamp = true; c.row = [b('On', on, () => on || go('turn_on', {}, 'on')()), b('Off', !on, () => on && go('turn_off', {}, 'off')())];
if (d === 'light' && dims(s)) c.slider = { label: 'Brightness', min: 1, max: 100, step: 1, value: on || this._keep ? this._pct(e) : this._last?.[e] || 50, unit: '%', live: true, run: (n) => { (this._last ||= {})[e] = n; this._keep = { e, v: n, t: Date.now() + 1500 }; this._call(e, d, 'turn_on', { brightness_pct: n }, 'on'); } };
if (e === this._own.dimmable_light) { c.own = true; if (this._own.change_colour) c.chips = [b('Change colour', false, () => this._call(this._own.change_colour, 'button', 'press'))]; }
} else if (d === 'switch') { const z = this._zone(e); c.row = [b(z ? 'Watch' : 'On', on, go('turn_on', {}, 'on')), b(z ? 'Pause' : 'Off', !on, go('turn_off', {}, 'off'))]; }
else if (d === 'fan') {
c.row = [b('On', on, go('turn_on', {}, 'on')), b('Off', !on, go('turn_off', {}, 'off'))];
if (has(s, 1)) c.slider = { label: 'Speed', min: 0, max: 100, step: a.percentage_step || 1, value: a.percentage || 0, unit: '%', run: (n) => go('set_percentage', { percentage: Math.round(n) })() };
if (has(s, 2)) c.chips = [b('Swing', !!a.oscillating, go('oscillate', { oscillating: !a.oscillating }))];
} else if (d === 'climate') {
c.chips = (a.hvac_modes || []).map((m) => b(cap(m), m === v, go('set_hvac_mode', { hvac_mode: m }, m)));
if (a.temperature != null) c.slider = { label: 'Temperature', min: a.min_temp ?? 16, max: a.max_temp ?? 30, step: a.target_temp_step || 1, value: a.temperature, unit: '°', run: (n) => go('set_temperature', { temperature: n })() };
} else if (d === 'cover') {
const gate = ['garage', 'gate', 'door'].includes(a.device_class);
c.row = [b('Open', v === 'open', go('open_cover'), gate), ...(has(s, 8) ? [b('Stop', false, go('stop_cover'))] : []), b('Close', v === 'closed', go('close_cover'))];
if (has(s, 4) && !gate) c.slider = { label: 'Open', min: 0, max: 100, step: 1, value: a.current_position ?? 0, unit: '%', run: (n) => go('set_cover_position', { position: n })() };
} else if (d === 'lock') c.row = [b('Lock', v === 'locked', go('lock')), b('Unlock', v === 'unlocked', go('unlock'), true)];
else if (d === 'media_player') {
const off = v === 'off' || v === 'standby'; c.row = [b(v === 'playing' ? 'Pause' : 'Play', false, go(v === 'playing' ? 'media_pause' : 'media_play')), ...(has(s, 256) ? [b('Turn off', off, go('turn_off'))] : [])];
if (has(s, 4) && a.volume_level != null) c.slider = { label: 'Volume', min: 0, max: 100, step: 1, value: Math.round(a.volume_level * 100), unit: '%', run: (n) => go('volume_set', { volume_level: n / 100 })() };
} else if (d === 'vacuum') c.row = [b('Start', v === 'cleaning', go('start')), b('Pause', v === 'paused', go('pause')), b('Dock', v === 'docked', go('return_to_base'))];
if (!s || v === 'unavailable') { c.row = []; c.chips = []; c.slider = null; }
return c;
}
_build() {
const r = this.shadowRoot, own = this._own, f = !!own.fan;
r.innerHTML = `<style>${CSS}</style><main><div class="row"><nav aria-label="Screens">${NAV.map((n, i) => `<button data-nav="${i}" aria-label="${n[0]}" title="${n[0]}" ${i ? '' : 'aria-current="page"'}>${ic(n[1])}</button>`).join('')}</nav>
<div class="col"><header><div class="hd"><button class="pill menu" data-menu="1" aria-label="Open the Home Assistant menu">${ic('M4 7h16M4 12h16M4 17h16')}</button><h1 id="hi"></h1></div><p id="date"></p></header>
<div class="row"><section class="house" aria-label="House"><div class="pic">${HOUSE}${POS.map((p, i) => `<button class="pin" data-pin="${i}" style="left:${p[0]};top:${p[1]}"><i></i><span></span></button>`).join('')}</div><div class="guard"><span class="disc">${ic('M12 3l7.5 3v5.5c0 4.6-3.1 7.9-7.5 9.5-4.4-1.6-7.5-4.9-7.5-9.5V6z', 26)}</span><div><h2>Guardian</h2><p>Add two door sensors and a motion sensor to use it</p></div></div></section>
<section class="areas" aria-label="Areas"><h2>Areas</h2><div id="places" style="display:grid;gap:10px"></div></section></div>
<div class="row"><section class="norm" aria-label="Lights"><div><h2>Lights</h2><p id="lsum"></p></div><div class="nls" id="lights"></div></section></div>
<div class="row" id="drow"><section class="norm" aria-label="Devices"><div><h2>Devices</h2><p>A new device shows up here by itself. Tap one to control it.</p></div><div class="nls tiles" id="rest"></div></section></div>
<div class="row"><section class="mode" aria-label="Living mode"><h2>Living mode</h2><div class="dial"><svg viewBox="0 0 300 272" width="300" height="272" aria-hidden="true"><circle cx="150" cy="156" r="112" fill="#050708" stroke="#343C40" stroke-width="12"/><path id="arc" fill="none" stroke-width="12" stroke-linecap="round"/></svg><div><strong id="mode"></strong><span>is on</span></div>${Object.entries(MODES).map(([k, m]) => `<button data-mode="${k}" style="left:${m[3]}px;top:${m[4]}px">${ic(m[5], 22)}${k}</button>`).join('')}</div><p id="mtext" aria-live="polite"></p></section>
${f ? `<section class="fan" aria-label="Fan"><div><h2>Fan</h2><p id="fan" aria-live="polite"></p></div>${FANPIC}<div class="btns" id="fb"></div></section>` : ''}</div></div></div></main>
<dialog aria-labelledby="pt"><div class="pop"><header><div><h2 id="pt"></h2><p id="ps" aria-live="polite"></p></div><button class="pill x" data-close="1" aria-label="Close">${ic('M6 6l12 12M18 6L6 18', 20)}</button></header>
<button class="lamp" data-lamp="1" aria-label="Correct the lamp picture">${LAMP}</button><p class="hint" id="hint">Picture wrong? Tap the lamp to correct it.</p><div class="big" id="big"></div><div class="btns" id="row"></div>
<div class="sl" id="sl"><div class="lbl"><span id="sn"></span><b id="pct"></b></div><div class="step"><button class="pill" data-step="-1" aria-label="Less">−</button><input type="range" id="rng"><button class="pill" data-step="1" aria-label="More">+</button></div></div><div class="chips" id="chips"></div></div></dialog>`;
this._menu();
const g = r.getElementById('rng'), snap = () => { const s = this._sl; return +Math.min(s.max, Math.max(s.min, s.min + Math.round((g.value - s.min) / s.step) * s.step)).toFixed(2); };
g.addEventListener('input', () => { const n = snap(); this._drag = true; this._to = null; this._raw = +g.value; this._bar(this._raw, n); if (this._sl.live && n !== this._sent) this._soon(n); else this._draw(); });
g.addEventListener('change', () => { const n = snap(); this._drag = false; clearTimeout(this._tm); this._tm = 0; this._sent = null; this._sl.run(n); });
g.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (k) { e.preventDefault(); this._nudge(k); } });
const stop = () => { clearTimeout(this._k1); clearInterval(this._k2); };
r.addEventListener('pointerdown', (e) => {
const b = e.target.closest('[data-step]'); stop(); this._hold = false; if (!b) return; b.addEventListener('pointerleave', stop, { once: true });
this._k1 = setTimeout(() => { this._hold = true; this._k2 = setInterval(() => { if (!this._nudge(+b.dataset.step, true)) stop(); }, 90); }, 400);
});
r.addEventListener('pointerup', stop); r.addEventListener('pointercancel', stop);
r.addEventListener('click', (e) => { if (this._hold) { this._hold = false; return; } if (e.target.localName === 'dialog') e.target.close(); const b = e.target.closest('button'); if (b && !b.disabled) this._tap(b.dataset); });
}
// While dragging, send at most one value every 120 ms.
_soon(n) { this._next = n; if (this._tm) return; const f = () => { this._sent = this._next; this._sl.run(this._next); this._tm = setTimeout(() => { this._tm = 0; if (this._drag && this._next !== this._sent) f(); }, 120); }; f(); }
_nudge(k, held) { const s = this._sl; if (!s) return false; const v = this._goal ?? s.value, n = +Math.min(s.max, Math.max(s.min, v + k * s.step)).toFixed(2); if (held && n === v) return false; this._goal = n; clearTimeout(this._gt); this._gt = setTimeout(() => { this._goal = null; this._draw(); }, 2500); this._bar(n, n); this._to = n; s.run(n); return true; }
_bar(v, n) { const r = this.shadowRoot, g = r.getElementById('rng'), s = this._sl; g.value = v; g.style.setProperty('--v', (v - s.min) / (s.max - s.min) * 100 + '%'); g.setAttribute('aria-valuetext', n + s.unit); r.getElementById('pct').textContent = n + s.unit; }
_glide(v) {
if (this._to === v) return; this._to = v; const a = +this.shadowRoot.getElementById('rng').value, t0 = performance.now();
const f = (t) => { if (this._drag || this._to !== v || !this._sl) return; const k = Math.min(1, Math.max(0, (t - t0) / 200)), x = a + (v - a) * (1 - (1 - k) ** 3); this._bar(x, k < 1 ? Math.round(x) : v); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
_tap(d) {
const h = this._h, own = this._own, dl = this.shadowRoot.querySelector('dialog');
if (d.menu) this.dispatchEvent(new Event('hass-toggle-menu', { bubbles: true, composed: true }));
else if (d.nav > 0) { history.pushState(null, '', NAV[d.nav][2]); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }
else if (d.area) { this._area = +d.area; this._update(); }
else if (d.pin) { const e = this._pins[d.pin], on = this._st(e) === 'on'; this._call(e, dom(e), on ? 'turn_off' : 'turn_on', {}, on ? 'off' : 'on'); }
else if (d.open) { this._o = d.open; this._to = this._goal = this._sig = this._sure = this._err = null; this._seen(d.open); this._update(); dl.showModal(); }
else if (d.close) dl.close();
else if (d.lamp) { const was = this._st(this._o) === 'on'; delete this._p[this._o]; h.callService('aura', 'correct_state', { entity_id: this._o, is_on: !was }); }
else if (d.step) this._nudge(+d.step);
else if (d.act) { const b = this._acts[d.act]; if (b.sure && this._sure !== b.label) { this._sure = b.label; setTimeout(() => { this._sure = null; this._draw(); }, 4000); this._draw(); } else { this._sure = null; b.run(); } }
else if (d.mode) this._call(own.living_mode, 'select', 'select_option', { option: d.mode }, d.mode);
else if (d.fan) this._fan[d.fan].run();
}
_load() { if (!this._known) { try { this._known = JSON.parse(localStorage.getItem('aura-seen')); } catch (e) {} } return this._known; }
_seen(e) { const k = this._load(); if (k && !k.includes(e)) { k.push(e); try { localStorage.setItem('aura-seen', JSON.stringify(k)); } catch (x) {} } }
_tiles(box, list) {
const r = this.shadowRoot, el = r.getElementById(box), fresh = this._fresh;
const sig = JSON.stringify(list.map((e) => [e, this._name(e), this._icon(e), fresh.includes(e)]));
if (el._sig !== sig) { el._sig = sig; el.innerHTML = list.map((e) => `<button class="area nl${fresh.includes(e) ? ' fresh' : ''}" data-open="${esc(e)}" aria-haspopup="dialog"><span class="disc">${ic(this._icon(e))}</span><span><b>${esc(this._name(e))}</b><small></small></span>${fresh.includes(e) ? '<span class="new">New</span>' : ''}</button>`).join(''); }
[...el.children].forEach((b, i) => { b.setAttribute('aria-pressed', this._lit(list[i])); b.querySelector('small').textContent = this._word(list[i]); });
}
_update() {
const h = this._h, r = this.shadowRoot, $ = (i) => r.getElementById(i), st = (e) => this._st(e), tz = h.config.time_zone, now = new Date(), own = this._own;
const hr = +new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hour12: false, timeZone: tz }).format(now);
$('hi').textContent = `Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}, ${h.user?.name || ''}`;
$('date').textContent = 'Aura · ' + new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: tz }).format(now);
const { lights, rest } = this._find(), all = [...lights, ...rest];
// The first visit knows every device already. After that, anything unknown is new.
if (!this._load()) { this._known = []; all.forEach((e) => this._seen(e)); }
this._fresh = all.filter((e) => !this._known.includes(e));
const front = (l) => [...l.filter((e) => this._fresh.includes(e)), ...l.filter((e) => !this._fresh.includes(e))];
this._tiles('lights', front(lights)); this._tiles('rest', front(rest)); $('drow').hidden = !rest.length;
const on = lights.filter((e) => st(e) === 'on').length; $('lsum').textContent = lights.length ? on + ' of ' + lights.length + ' on. Tap a light to control it.' : 'No lights yet. A new light shows up here by itself.';
if (this._fresh.length && this._shown !== this._fresh[0] && !r.querySelector('dialog').open) { this._shown = this._fresh[0]; setTimeout(() => r.querySelector('.fresh')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 300); }
// The house picture shows up to two places with two on/off lights each.
const groups = new Map(); [...this._pick.keys()].filter((e) => h.states[e]).forEach((e) => { const n = this._name(e).replace(/ \d+$/, ''); groups.set(n, [...(groups.get(n) || []), e]); });
const places = [...groups].slice(0, 2); if (this._area >= places.length) this._area = 0;
this._pins = [0, 1, 2, 3].map((i) => places[i >> 1]?.[1][i % 2]);
r.querySelectorAll('.glow').forEach((g, i) => { g.style.opacity = this._pins[i] && st(this._pins[i]) === 'on' ? 1 : 0; });
let path = ''; r.querySelectorAll('.pin').forEach((b, i) => { const e = this._pins[i], s = e && st(e), ok = s === 'on' || s === 'off'; b.hidden = !e || (i >> 1) !== this._area; if (b.hidden) return; path += LINES[i >> 1].match(/M[^M]+/g)[i % 2]; b.disabled = !ok; b.classList.toggle('wait', this._p[e]?.old === h.states[e].state); b.setAttribute('aria-pressed', s === 'on'); b.children[0].style.background = s === 'on' ? '#FFB547' : '#5D686D'; b.children[1].textContent = (places[i >> 1][1].length > 1 ? 'Light ' + (i % 2 + 1) : 'Light') + ' ' + (ok ? s : 'offline'); });
$('lines').setAttribute('d', path);
const P = [['M4 21V10l8-6l8 6v11M9 21v-7h6v7', '#7A3FD0'], ['M3 6h18v12H3zM3 12h18M9 6v6M15 12v6', '#B4581A']], rooms = Object.values(h.areas || {}).slice(0, 6).map((a) => [a.name, Object.values(h.devices || {}).filter((d) => d.area_id === a.area_id).length]);
const A = places.map(([n, l], i) => { const k = l.filter((e) => st(e) === 'on').length; return `<button class="area" data-area="${i}" aria-pressed="${i === this._area}"><span class="disc" style="background:linear-gradient(#0B0F11 40%,${P[i][1]})">${ic(P[i][0])}</span><span><b>${esc(n)}</b><small>${k ? k + ' of ' + l.length + ' on' : l.every((e) => st(e) === 'off') ? 'All off' : 'Offline'}</small></span></button>`; }).join('')
+ rooms.map(([n, c]) => `<div class="area none"><span class="disc">${ic(/kitchen/i.test(n) ? 'M7 3v18M4 3v5c0 2 6 2 6 0V3M17 21V3c-3 2-3 8 0 10' : /bed/i.test(n) ? 'M3 19V6M3 15h18v4M21 15v-3c0-2-1-3-3-3h-8v6M6 11h1' : 'M5 11V7h14v4M3 11h3v4h12v-4h3v7H3zM6 18v2M18 18v2')}</span><span><b>${esc(n)}</b><small>${c ? c + (c > 1 ? ' devices' : ' device') : 'No devices yet'}</small></span></div>`).join('');
if (this._as !== A) { this._as = A; $('places').innerHTML = A; }
const m = st(own.living_mode), M = MODES[m], pt = (a) => { a *= Math.PI / 180; return (150 + 112 * Math.cos(a)).toFixed(1) + ' ' + (156 + 112 * Math.sin(a)).toFixed(1); };
const main = r.querySelector('main'); main.classList.toggle('away', m === 'Away'); main.style.setProperty('--tint', M ? M[1] : '#0000');
$('mode').textContent = m || 'Offline'; $('arc').setAttribute('d', M ? `M${pt(M[0] - 52)}A112 112 0 0 1 ${pt(M[0] + 52)}` : ''); $('arc').setAttribute('stroke', M ? M[1] : 'none');
$('mtext').textContent = (M ? M[2] + ' ' : '') + 'Changing mode doesn’t switch any devices yet.';
r.querySelectorAll('[data-mode]').forEach((b) => { const x = b.dataset.mode === m; b.disabled = !own.living_mode; b.setAttribute('aria-pressed', x); b.style.background = x ? MODES[m][1] : ''; b.style.color = x ? '#0B0F11' : ''; });
if (own.fan) this._drawFan();
this._draw();
}
_drawFan() {
const r = this.shadowRoot, e = this._own.fan, s = this._h.states[e], a = s?.attributes || {}, on = this._st(e) === 'on', F = r.querySelector('.fan'), n = Math.round(100 / (a.percentage_step || 100)), p = on ? a.percentage || 0 : 0, hi = p > 50;
F.classList.toggle('run', on); F.classList.toggle('swing', on && !!a.oscillating); F.style.setProperty('--sp', p ? hi ? '.35s' : '.7s' : '1.2s');
const go = (srv, data, to) => () => this._call(e, 'fan', srv, data, to), B = [['Fan on', on, go('turn_on', {}, 'on')], ['Fan off', !on, go('turn_off', {}, 'off')]];
if (has(s, 1)) { if (n > 1) B.push(['Medium', on && p > 0 && !hi, go('set_percentage', { percentage: 50 })]); B.push(['High', on && hi, go('set_percentage', { percentage: 100 })]); }
if (has(s, 2)) B.push(['Swing', !!a.oscillating, go('oscillate', { oscillating: !a.oscillating })]);
if (this._own.all_off) B.push(['All off', false, () => this._call(this._own.all_off, 'button', 'press')]);
this._fan = B.map((b) => ({ run: b[2] })); const box = r.getElementById('fb'); if (box.children.length !== B.length) box.innerHTML = B.map((b, i) => `<button class="pill" data-fan="${i}">${b[0]}</button>`).join('');
B.forEach((b, i) => box.children[i].setAttribute('aria-pressed', b[1]));
r.getElementById('fan').textContent = this._err === e ? 'Could not send. Try again.' : !on ? 'Off' : 'On' + (p ? hi ? ', high speed' : ', medium speed' : '') + (a.oscillating ? ', swinging' : '');
}
_draw() {
const e = this._o; if (!e) return; const r = this.shadowRoot, $ = (i) => r.getElementById(i), c = this._ctl(e), on = this._lit(e), G = r.querySelector('dialog');
$('pt').textContent = this._name(e); $('ps').textContent = this._err === e || this._err && this._err === this._own.change_colour && c.own ? 'Could not send. Try again.' : this._word(e);
G.querySelector('.lamp').hidden = !c.lamp; G.querySelector('.lamp').disabled = !c.own; $('hint').hidden = !c.own; $('big').hidden = !!c.lamp;
if (!c.lamp) { $('big').className = 'big' + (on ? ' on' : ''); if ($('big')._k !== e) { $('big')._k = e; $('big').innerHTML = `<span>${ic(c.icon, 48)}</span>`; } }
this._acts = [...c.row, ...c.chips]; const sig = JSON.stringify(this._acts.map((b) => b.label)) + this._sure;
if (this._sig !== sig) { this._sig = sig; const f = (l, o) => l.map((b, i) => `<button class="pill" data-act="${i + o}">${esc(b.sure && this._sure === b.label ? 'Tap again to ' + b.label.toLowerCase() : b.label)}</button>`).join(''); $('row').innerHTML = f(c.row, 0); $('chips').innerHTML = f(c.chips, c.row.length); }
G.querySelectorAll('[data-act]').forEach((b) => b.setAttribute('aria-pressed', !!this._acts[b.dataset.act].pressed));
const s = c.slider; $('sl').hidden = !s; $('row').hidden = !c.row.length; $('chips').hidden = !c.chips.length;
if (s) { this._sl = s; const g = $('rng'); g.min = s.min; g.max = s.max; g.step = Math.min(.25, s.step / 4); g.setAttribute('aria-label', s.label); $('sn').textContent = s.label; g.style.setProperty('--c', on ? c.lamp ? '#FFB547' : '#3CC0FF' : '#5D686D'); if (!this._drag) { const v = this._goal ?? s.value; if (this._to === null || this._to === undefined) { this._to = v; this._bar(v, v); } else this._glide(v); } } else if (!this._drag) this._sl = null;
if (c.lamp) { const a = this._h.states[e]?.attributes || {}, v = s ? this._drag ? this._raw : s.value : 90; G.style.setProperty('--lc', a.rgb_color && !c.own ? `rgb(${a.rgb_color})` : '#FFCF7D'); G.querySelectorAll('.lit').forEach((x) => { x.style.opacity = on ? .2 + v * .008 : 0; }); }
}
}
customElements.get('aura-home-panel') || customElements.define('aura-home-panel', AuraHomePanel);
document.fonts.add(new FontFace('Outfit', `url(${new URL('outfit.woff2', import.meta.url)})`, { weight: '300 600' }));
