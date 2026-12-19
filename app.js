const FX = 42;
const SEC = {
 1:["Енергетична стійкість",77448,"#e0a100"],2:["Рухомий склад",46704,"#00897b"],3:["Київські Діаметри",43470,"#d32f2f"],
 4:["Метро, мости, трамвай",23688,"#1e56d0"],5:["BRT",6090,"#7b3ff2"],6:["Укриття, МАФи, безбар'єрність",23352,"#128c8c"],
 7:["Дороги, світлофори, паркінги",18480,"#666"],8:["Мегапроєкти",50400,"#c2185b"],9:["Естетика та набережна",15834,"#0072b2"]};
const PH2 = {3:14700, 8:50400};            // Черга 2 за таблицею PDF
const KIND = {metro:"М",metro_new:"М+",hub:"Х",rail:"Е",parking:"P",medical:"+",museum:"Му",bridge:"≈",cogen:"⚡",bess:"B",bunker:"С",shelter:"У",k1:"К"};
const STYLE = {rail:{color:"#d32f2f",weight:4},tram:{color:"#e65100",weight:4},brt:{color:"#7b3ff2",weight:5},
 quay:{color:"#0072b2",weight:5},tunnel:{color:"#c2185b",weight:4,dashArray:"8 8"},vkad:{color:"#c2185b",weight:4}};
const REG = {1:6,2:4,3:6,4:3,5:2,6:6,7:3,8:7,9:9}; // позицій у реєстрі PDF
const st = {on:new Set(Object.keys(SEC).map(Number)), phase:0, q:""};
const map = L.map("map",{zoomControl:false}).setView([50.45,30.52],11);
L.control.zoom({position:"bottomleft"}).addTo(map);
L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",{attribution:"© OpenStreetMap, © CARTO",maxZoom:19}).addTo(map);
const group = L.layerGroup().addTo(map);
let feats = [];
const fmt = (n,d=0) => n.toLocaleString("uk-UA",{maximumFractionDigits:d});
const hay = f => Object.values(f.properties).join(" ").toLowerCase();
const visible = f => st.on.has(f.properties.section) && (!st.phase || f.properties.phase==st.phase) && (!st.q || hay(f).includes(st.q));

function secBudget(s){ const t=SEC[s][1], p2=PH2[s]||0; return st.phase==1?t-p2 : st.phase==2?p2 : t; }
function renderPanel(){
  const sum=[...st.on].reduce((a,s)=>a+secBudget(s),0), all=Object.keys(SEC).reduce((a,s)=>a+secBudget(+s),0);
  uah.textContent=fmt(sum/1000,2); usd.textContent="$"+fmt(sum/FX/1000,2)+" млрд";
  fill.style.width=(sum/305466*100)+"%"; share.textContent=`${fmt(sum/all*100,1)}% від обсягу за поточною чергою`;
  layers.innerHTML=Object.entries(SEC).map(([s,[n,t,c]])=>{
    const cnt=feats.filter(f=>f.properties.section==s).length;
    return `<div class="lyr"><input type="checkbox" id="s${s}" data-s="${s}" ${st.on.has(+s)?"checked":""}>
    <label for="s${s}"><span class="sw" style="background:${c}"></span>${n}</label><em>${fmt(secBudget(+s)/1000,2)} млрд</em>
    <small>${cnt?cnt+" об'єктів на карті":"без геометрії (закупівлі, мережеві роботи)"} · ${REG[s]} позицій реєстру</small></div>`}).join("");
}
function renderMap(){
  group.clearLayers();
  feats.filter(visible).forEach(f=>{
    const p=f.properties; let l;
    if(f.geometry.type=="LineString") l=L.polyline(f.geometry.coordinates.map(c=>[c[1],c[0]]),STYLE[p.style]||{});
    else { const [x,y]=f.geometry.coordinates;
      l=L.marker([y,x],{icon:L.divIcon({className:"",iconSize:[22,22],html:`<div class="pin" style="background:${SEC[p.section][2]}">${KIND[p.kind]||"•"}</div>`})}); }
    l.on("click",()=>open(p)).bindTooltip(p.name||p.title); group.addLayer(l);
  });
}
function open(p){
  drawer.hidden=false;
  drawer.innerHTML=`<button class="x" onclick="drawer.hidden=true" aria-label="Закрити">×</button>
  <code>${p.code}</code><h2>${p.name||p.title}</h2>
  <dl><dt>Титул</dt><dd>${p.title}</dd><dt>Пріоритетність</dt><dd>${p.phase==1?"Черга 1 (до 31.12.2027)":"Черга 2 (перехідний мегапроєкт)"}</dd>
  <dt>Фізичний обсяг у 2027 р.</dt><dd>${p.scope}</dd>
  <dt>Кошторис</dt><dd>${fmt(p.uah,1)} млн грн · $${fmt(p.usd,1)} млн</dd><dt>Обґрунтування вартості</dt><dd>${p.basis}</dd>
  ${p.space_type?`<dt>Тип нового громадського простору</dt><dd>${p.space_type}</dd><dt>Елементи благоустрою</dt><dd>${p.elements}</dd>`:""}
  ${p.approx?`<dt>Координати</dt><dd>орієнтовні (репрезентативна точка); запустіть build_geodata.py --online для прив'язки до OSM</dd>`:""}
  ${p.area?`<dt>Благоустрій</dt><dd>Площа ${fmt(p.area)} м²</dd>`:""}
  ${p.source?`<dt>Геометрія</dt><dd>${p.source=="osm"?"за реальними ways OSM":"орієнтири (для точної геометрії запустіть build_geodata.py --online)"}</dd>`:""}</dl>
  ${p.prompt?`<h3>Архітектурне ТЗ</h3><pre id="pr">${p.prompt}</pre><button class="cp" onclick="navigator.clipboard.writeText(pr.textContent);this.textContent='Скопійовано'">Скопіювати промпт</button>`:""}`;
}
const refresh=()=>{renderPanel();renderMap()};
layers.addEventListener("change",e=>{const s=+e.target.dataset.s; e.target.checked?st.on.add(s):st.on.delete(s); refresh()});
phase.addEventListener("click",e=>{if(!e.target.dataset.p)return; st.phase=+e.target.dataset.p;
  [...phase.children].forEach(b=>b.classList.toggle("on",b==e.target)); refresh()});
q.addEventListener("input",()=>{st.q=q.value.trim().toLowerCase(); renderMap()});
Promise.all(["routes","points"].map(n=>fetch(`data/${n}.geojson`).then(r=>r.json()))).then(([a,b])=>{feats=[...a.features,...b.features];refresh()});
