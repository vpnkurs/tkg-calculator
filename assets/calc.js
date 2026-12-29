/* TKG Calculator — калькулятор грузоперевозок ТК «Грузовоз».
 * Тарифы читаются из <script type="application/json" id="fc-tariff">, который выводит плагин.
 * Межгород: если адрес погрузки или выгрузки находится вне Москвы и Московской области.
 * Если регион адреса определить не удалось — резервное правило: маршрут от inter.fromKm км. */
(function(){
function goal(n){try{if(window.ym)ym(93126894,"reachGoal",n)}catch(e){}}
var $=function(i){return document.getElementById(i)},root=$("fc-calc");
if(!root)return;
if(!root.closest("[data-theme],.dark,.theme-dark"))root.classList.add("fc-auto");
var T=JSON.parse($("fc-tariff").textContent);
var FC_ENDPOINT="/wp-admin/admin-ajax.php";
var GEO="https://photon.komoot.io/api/";
var ROUTE="https://router.project-osrm.org/route/v1/driving/";
var MKAD=[[55.7528,37.8421],[55.7587,37.8424],[55.7652,37.8428],[55.7719,37.8431],[55.7805,37.8421],[55.7857,37.8416],[55.7934,37.8411],[55.8003,37.84],[55.8079,37.8393],[55.8152,37.8385],[55.8225,37.8364],[55.8321,37.8235],[55.8381,37.8117],[55.8391,37.8098],[55.8467,37.7958],[55.8503,37.7881],[55.8564,37.7763],[55.8608,37.7677],[55.8677,37.7543],[55.8685,37.7527],[55.8746,37.7409],[55.8786,37.7332],[55.8847,37.7216],[55.8894,37.7118],[55.8949,37.6871],[55.895,37.6739],[55.8957,37.6599],[55.896,37.656],[55.8972,37.6441],[55.8991,37.6312],[55.902,37.6172],[55.9072,37.5986],[55.9096,37.589],[55.9101,37.5666],[55.9093,37.5588],[55.9077,37.544],[55.9018,37.5188],[55.8962,37.5056],[55.8909,37.4941],[55.8882,37.4872],[55.8865,37.4796],[55.8831,37.4666],[55.8821,37.4492],[55.8786,37.4351],[55.874,37.4203],[55.8626,37.4006],[55.8542,37.3952],[55.8444,37.3926],[55.8333,37.3961],[55.8248,37.3936],[55.8175,37.3909],[55.8094,37.3888],[55.8039,37.3861],[55.8019,37.3846],[55.7952,37.3783],[55.7827,37.37],[55.7746,37.3698],[55.7674,37.3696],[55.7634,37.3694],[55.7548,37.3693],[55.7443,37.3705],[55.7387,37.3733],[55.7307,37.3774],[55.7238,37.3809],[55.7181,37.3838],[55.71,37.3887],[55.7037,37.3968],[55.698,37.4046],[55.6925,37.4116],[55.6915,37.4125],[55.6855,37.4158],[55.6782,37.4204],[55.6716,37.4254],[55.6649,37.4304],[55.6587,37.4365],[55.6525,37.4439],[55.6459,37.4517],[55.6393,37.4593],[55.6331,37.4666],[55.626,37.4744],[55.6192,37.4829],[55.6108,37.4926],[55.6023,37.5021],[55.5956,37.5136],[55.5917,37.5289],[55.5877,37.5456],[55.5849,37.556],[55.5813,37.5724],[55.5778,37.5869],[55.5757,37.6048],[55.5748,37.6198],[55.5738,37.6365],[55.5728,37.6531],[55.5748,37.6847],[55.58,37.6987],[55.5854,37.7131],[55.5905,37.7259],[55.5965,37.7405],[55.6023,37.7538],[55.6084,37.765],[55.6148,37.7765],[55.6203,37.7866],[55.6267,37.7982],[55.6327,37.8075],[55.6372,37.8144],[55.6456,37.8271],[55.6519,37.8358],[55.6613,37.8395],[55.6701,37.8367],[55.6789,37.8335],[55.691,37.8293],[55.6985,37.83],[55.7047,37.8331],[55.7102,37.836],[55.7184,37.8387],[55.725,37.8395],[55.7301,37.8401],[55.738,37.8411],[55.7446,37.8417],[55.7477,37.8418]];
function inMkad(lat,lon){var ins=false;for(var i=0,j=MKAD.length-1;i<MKAD.length;j=i++){var yi=MKAD[i][0],xi=MKAD[i][1],yj=MKAD[j][0],xj=MKAD[j][1];if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi))ins=!ins}return ins}
function hav(a,b){var r=Math.PI/180,dp=(b[0]-a[0])*r,dl=(b[1]-a[1])*r,s=Math.sin(dp/2)*Math.sin(dp/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dl/2)*Math.sin(dl/2);return 12742*Math.asin(Math.sqrt(s))}
var podHint=document.createElement("div");podHint.className="fc-hint";$("fc-pod").insertAdjacentElement("afterend",podHint);
var podSeq=0,podFrom=null,podMsg="",podErr=false;
function setPod(v,msg,err){if(v!==null)$("fc-pod").value=v;podMsg=msg;podErr=!!err;podHint.textContent=msg;podHint.className=err?"fc-hint fc-err":"fc-hint";calc()}
function updatePod(){
  var a=addr.from,my=++podSeq;
  if(!a){setPod(0,"");return}
  if(inMkad(a.lat,a.lon)){setPod(0,"Погрузка в пределах МКАД — подача не начисляется.");return}
  setPod(null,"Считаем подачу от МКАД…");
  fetch(ROUTE+"37.6175,55.7520;"+a.lon+","+a.lat+"?overview=full&geometries=geojson")
    .then(function(r){if(!r.ok)throw new Error();return r.json()})
    .then(function(j){
      if(my!==podSeq)return;
      if(j.code!=="Ok"||!j.routes||!j.routes.length)throw new Error();
      var c=j.routes[0].geometry.coordinates,tot=0,out=0;
      for(var i=1;i<c.length;i++){var d=hav([c[i-1][1],c[i-1][0]],[c[i][1],c[i][0]]);tot+=d;if(!inMkad(c[i][1],c[i][0]))out+=d}
      var km=tot?Math.ceil(out/tot*j.routes[0].distance/1000):0;
      setPod(km,km?"Подача рассчитана автоматически: "+km+" км от МКАД до адреса погрузки.":"Погрузка у МКАД — подача не начисляется.");
    })
    .catch(function(){if(my!==podSeq)return;setPod(null,"Не удалось рассчитать подачу от МКАД — укажите её вручную.",true)});
}
var lastText="",addr={from:null,to:null},route=null,routeSeq=0;
var fmt=function(n){return Math.round(n).toLocaleString("ru-RU")+" ₽"};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};

/* --- Межгород: выезд за пределы Москвы и Московской области (v1.0.0) --- */
var HOME_KLADR=["77","50"];
var HOME_NAMES=/^(г\.?\s*)?(москва|московская обл(асть|\.)?|moscow|moscow oblast)$/i;
function isHome(a){
  if(!a)return null;
  if(a.kladr)return HOME_KLADR.indexOf(a.kladr)>=0;
  if(a.reg)return HOME_NAMES.test(String(a.reg).trim());
  return null;
}
function isInter(){
  if(!route||!T.inter)return false;
  var regions=keys().map(function(k){return isHome(addr[k])});
  return regions.includes(false)||(regions.includes(null)&&route.forward>=(T.inter.fromKm||100));
}

T.vehicles.forEach(function(v,i){var o=document.createElement("option");o.value=i;o.textContent=v.name;$("fc-veh").appendChild(o)});
if(T.vehicles.length>1)$("fc-vwrap").hidden=false;
function buildHours(){
  var V=T.vehicles[+$("fc-veh").value||0],sel=$("fc-h"),cur=sel.dataset.ready?+sel.value:V.packs[0].h,last=V.packs[V.packs.length-1].h,opts=V.packs.map(function(p){return p.h});
  for(var x=last+1;x<=(T.maxHours||16);x++)opts.push(x);
  sel.innerHTML="";
  opts.forEach(function(h){var o=document.createElement("option");o.value=h;o.textContent=h>last?h+" ч ("+last+" ч + "+(h-last)+" доп.)":h+" ч";sel.appendChild(o)});
  sel.value=opts.indexOf(cur)>=0?cur:opts[0];sel.dataset.ready=1;
}
function travelH(){return route?route.min/60:0}
var requestedHours=0;
$("fc-h").addEventListener("change",function(){requestedHours=+this.value});
function enforceHours(){
  var sel=$("fc-h"),need=travelH(),minOpt=null;
  [].forEach.call(sel.options,function(o){var ok=+o.value>=need;o.disabled=!ok;if(ok&&minOpt===null)minOpt=+o.value});
  if(minOpt===null){minOpt=+sel.options[sel.options.length-1].value;sel.options[sel.options.length-1].disabled=false}
  sel.value=!isInter()&&requestedHours>=minOpt&&Array.from(sel.options).some(function(o){return +o.value===requestedHours})?requestedHours:minOpt;
  $("fc-hmin").textContent=need?"Минимум по маршруту: "+minOpt+" ч (в пути около "+dur(Math.round(need*60))+(($("fc-back").checked)?" с обратным путём":"")+"). Меньшее время выбрать нельзя.":"Минимальный заказ — "+sel.options[0].value+" часа.";
}
buildHours();
$("fc-veh").addEventListener("change",function(){buildHours();enforceHours()});

function fmtAddr(f){
  var p=f.properties,main=p.street?p.street+(p.housenumber?", "+p.housenumber:""):(p.name||""),sub=[];
  if(p.street&&p.name&&p.name!==p.street&&p.type!=="house")main=p.name+", "+main;
  [p.city||p.town||p.village||p.county,p.state].forEach(function(x){if(x&&sub.indexOf(x)<0&&x!==main)sub.push(x)});
  if(!main)main=sub.shift()||"";
  return{main:main,sub:sub.join(", "),full:[main].concat(sub).join(", "),lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0],reg:p.state||(p.type==="state"?p.name:"")||""};
}
function geocodePhoton(q,limit){
  var L=limit||7,base=GEO+"?q="+encodeURIComponent(q)+"&lang=default";
  function get(u){return fetch(u).then(function(r){if(!r.ok)throw new Error();return r.json()})}
  var addrReq=get(base+"&limit="+L+"&lat=55.75&lon=37.62");
  var placeReq=/\d/.test(q)?Promise.resolve({features:[]}):get(base+"&limit=3&layer=city").catch(function(){return{features:[]}});
  return Promise.all([placeReq,addrReq]).then(function(rs){
    var feats=(rs[0].features||[]).concat(rs[1].features||[]),seen={};
    return feats.filter(function(f){return f.properties.countrycode==="RU"}).map(fmtAddr).filter(function(a){if(seen[a.full])return false;seen[a.full]=1;return true}).slice(0,L);
  });
}
var DD_KEY=window.TKG_DD_KEY||"";
var DD_URL="https://suggestions.dadata.ru/suggestions/api/4_1/rs/suggest/address";
function geocode(q,limit){
  if(!DD_KEY)return geocodePhoton(q,limit);
  var L=limit||7;
  function dd(body){return fetch(DD_URL,{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json","Authorization":"Token "+DD_KEY},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw new Error();return r.json()}).then(function(j){return j.suggestions||[]})}
  var cityReq=/\d/.test(q)?Promise.resolve([]):dd({query:q,count:3,from_bound:{value:"city"},to_bound:{value:"city"}}).catch(function(){return[]});
  var addrReq=dd({query:q,count:L,locations_boost:[{kladr_id:"77"},{kladr_id:"50"}]});
  return Promise.all([cityReq,addrReq]).then(function(rs){var seen={};return rs[0].concat(rs[1]).filter(function(x){return x.data&&x.data.geo_lat&&x.data.geo_lon}).map(function(x){var d=x.data;return{main:x.value,sub:"",full:x.value,lat:+d.geo_lat,lon:+d.geo_lon,kladr:String(d.region_kladr_id||"").slice(0,2),reg:d.region_with_type||d.region||""}}).filter(function(a){if(seen[a.full])return false;seen[a.full]=1;return true}).slice(0,L)}).catch(function(){return geocodePhoton(q,limit)});
}
function showRoute(msg,err){var el=$("fc-route");el.textContent=msg;el.className=err?"fc-hint fc-err":"fc-hint"}
function dur(m){var h=Math.floor(m/60),mm=m%60;return(h?h+" ч ":"")+mm+" мин"}
// Измеряем часть пути за кольцом по полной геометрии дорожного маршрута.
function outsideDistance(r){
  var c=r.geometry&&r.geometry.coordinates;
  if(!c||c.length<2)return null;
  var total=0,outside=0;
  for(var i=1;i<c.length;i++){
    var a=c[i-1],b=c[i],d=hav([a[1],a[0]],[b[1],b[0]]);
    total+=d;
    // Делим длинные отрезки у границы с шагом не более 20 м.
    var n=Math.max(1,Math.ceil(d*50));
    for(var j=0;j<n;j++){
      var t=(j+0.5)/n;
      if(!inMkad(a[1]+t*(b[1]-a[1]),a[0]+t*(b[0]-a[0])))outside+=d/n;
    }
  }
  return total?Math.round(r.distance*outside/total/100)/10:0;
}
var outsideNote=document.createElement("div");
outsideNote.id="fc-outside";
outsideNote.className="fc-hint";
$("fc-km").insertAdjacentElement("afterend",outsideNote);
function syncPod(ready){
  var local=ready&&!isInter(),field=$("fc-pod");
  var outside=keys().some(function(k){return isHome(addr[k])===false});
  var hide=ready?!local:outside||!!addr.from;
  [field,field.labels[0],podHint].forEach(function(el){el.style.display=hide?"none":""});
  if(!local){
    if(outside||!addr.from||addr.from!==podFrom){
      podFrom=null;podSeq++;field.value=0;podMsg="";podErr=false;podHint.textContent="";
    }
  }else if(addr.from!==podFrom){podFrom=addr.from;updatePod()}
}
function applyRoute(){
  if(!route){calc();return}
  var inter=isInter(),back=$("fc-back").checked,km=route.km;
  $("fc-km").value=km;
  outsideNote.textContent=inter?"":route.outside===null?"Не удалось определить пробег за МКАД.":"Из них за МКАД — около "+route.outside.toLocaleString("ru-RU")+" км";
  syncPod(true);
  enforceHours();
  $("fc-h").disabled=inter;if(inter)$("fc-hmin").textContent="Междугородний рейс: время не тарифицируется — включено 1 ч погрузки и 1 ч выгрузки.";
  showRoute("Расстояние по дорогам: "+route.km+" км, в пути около "+dur(route.min)+(back?" (включая возврат к первой погрузке).":"."));
  calc();
}
function updateRoute(){
  outsideNote.textContent="";
  syncPod(false);
  $("fc-h").disabled=false;
  var my=++routeSeq,points=keys().map(function(k){return addr[k]}),back=$("fc-back").checked;
  route=null;
  $("fc-km").value="";
  $("fc-pts").value=stops.length;
  enforceHours();
  calc();
  if(points.some(function(p){return !p})){
    showRoute("Укажите все адреса маршрута и выберите их из подсказок.");return;
  }
  if(back)points.push(addr.from);
  showRoute("Считаем маршрут…");
  fetch(ROUTE+points.map(function(p){return p.lon+","+p.lat}).join(";")+(points.some(function(p){return isHome(p)===false})?"?overview=false":"?overview=full&geometries=geojson"))
    .then(function(r){if(!r.ok)throw new Error();return r.json()})
    .then(function(j){
      if(my!==routeSeq)return;
      if(j.code!=="Ok"||!j.routes||!j.routes.length)throw new Error();
      var r=j.routes[0],meters=r.distance;
      if(!Number.isFinite(meters)||meters<0||!Number.isFinite(r.duration)||r.duration<0)throw new Error();
      if(back){
        if(!r.legs||r.legs.length!==points.length-1)throw new Error();
        meters=r.legs.slice(0,-1).reduce(function(n,leg){return n+leg.distance},0);
        if(!Number.isFinite(meters)||meters<0)throw new Error();
      }
      route={km:Math.ceil(r.distance/1000),forward:Math.ceil(meters/1000),min:Math.round(r.duration/60)};
      route.outside=isInter()?null:outsideDistance(r);
      applyRoute();
    })
    .catch(function(){if(my!==routeSeq)return;route=null;showRoute("Не удалось рассчитать маршрут. Проверьте адреса и повторите расчёт.",true);calc()});
}
function ac(key){
  var inp=$("fc-"+key),list=$("fc-"+key+"-s"),items=[],sel=-1,timer=null,seq=0;
  function close(){list.hidden=true;inp.setAttribute("aria-expanded","false");inp.removeAttribute("aria-activedescendant");sel=-1}
  function render(){
    list.innerHTML="";
    items.forEach(function(a,i){
      var li=document.createElement("li");li.id="fc-"+key+"-o"+i;li.setAttribute("role","option");li.setAttribute("aria-selected",i===sel?"true":"false");
      li.textContent=a.main;if(a.sub){var s=document.createElement("small");s.textContent=a.sub;li.appendChild(s)}
      li.addEventListener("mousedown",function(e){e.preventDefault();pick(a)});
      list.appendChild(li);
    });
    list.hidden=!items.length;inp.setAttribute("aria-expanded",items.length?"true":"false");
    if(sel>=0){inp.setAttribute("aria-activedescendant","fc-"+key+"-o"+sel);list.children[sel].scrollIntoView({block:"nearest"})}
  }
  function pick(a){inp.value=a.full;addr[key]=a;items=[];seq++;close();updateRoute()}
  inp.addEventListener("input",function(e){
    seq++;items=[];close();var had=addr[key];addr[key]=null;clearTimeout(timer);
    if(had)updateRoute();
    if(e.detail==="swap")return;
    var q=inp.value.trim();
    if(q.length<3){items=[];close();return}
    timer=setTimeout(function(){var my=++seq;geocode(q).then(function(r){if(my!==seq||document.activeElement!==inp)return;items=r;sel=-1;render()}).catch(function(){})},300);
  });
  inp.addEventListener("keydown",function(e){
    if(e.key==="Enter")e.preventDefault();
    if(list.hidden||!items.length)return;
    if(e.key==="ArrowDown"){sel=(sel+1)%items.length;render();e.preventDefault()}
    else if(e.key==="ArrowUp"){sel=(sel-1+items.length)%items.length;render();e.preventDefault()}
    else if(e.key==="Enter"){pick(items[sel>=0?sel:0])}
    else if(e.key==="Escape")close();
  });
  inp.addEventListener("blur",function(){
    clearTimeout(timer);
    setTimeout(function(){
      close();
      var q=inp.value.trim();
      if(!inp.isConnected||document.activeElement===inp||addr[key]||q.length<3)return;
      var my=++seq;
      geocode(q,1).then(function(r){if(!inp.isConnected||my!==seq||addr[key])return;if(r[0]){addr[key]=r[0];updateRoute()}else showRoute("Адрес «"+q+"» не найден. Уточните его.",true)}).catch(function(){});
    },200);
  });
}
var stops=[],nextId=0;
function keys(){return ["from"].concat(stops,["to"])}
function addStop(type,kind){
  var key="stop"+(++nextId),row=document.createElement("div");
  var field=$("fc-from").parentElement.cloneNode(true);
  var input=field.querySelector("input"),list=field.querySelector("ul");
  input.id="fc-"+key;input.value="";list.id=input.id+"-s";list.hidden=true;list.textContent="";
  input.setAttribute("aria-controls",list.id);input.setAttribute("aria-expanded","false");
  input.removeAttribute("aria-activedescendant");
  var label=document.createElement("label");
  label.className=kind;label.htmlFor=input.id;label.textContent=type;
  var actions=document.createElement("div");actions.className="fc-actions";
  function button(title,fn){
    var b=document.createElement("button");b.type="button";b.textContent=title;
    b.addEventListener("click",fn);actions.appendChild(b);
  }
  button("Удалить",function(){
    stops.splice(stops.indexOf(key),1);delete addr[key];row.remove();updateRoute();
  });
  row.append(label,field,actions);$("fc-stops").appendChild(row);
  stops.push(key);ac(key);updateRoute();input.focus();
}
$("fc-add-load").onclick=function(){addStop("Дополнительная погрузка","fc-loading")};
$("fc-add-unload").onclick=function(){addStop("Дополнительная выгрузка","fc-unloading")};
ac("from");ac("to");
var swap=document.createElement("button");
swap.type="button";
swap.id="fc-swap";
swap.textContent="⇅ Поменять адреса";
swap.title="Поменять местами первую погрузку и последнюю выгрузку";
$("fc-add-unload").insertAdjacentElement("afterend",swap);
swap.addEventListener("click",function(){
  var from=$("fc-from"),to=$("fc-to"),start=addr.from,end=addr.to;
  var value=from.value;
  from.value=to.value;
  to.value=value;
  // Отменяем устаревшие подсказки для обоих полей.
  addr.from=addr.to=null;
  from.dispatchEvent(new CustomEvent("input",{detail:"swap"}));
  to.dispatchEvent(new CustomEvent("input",{detail:"swap"}));
  addr.from=end;
  addr.to=start;
  updateRoute();
  [from,to].forEach(function(field){
    if(field.value.trim()&&!addr[field===from?"from":"to"])field.dispatchEvent(new Event("blur"));
  });
});
$("fc-back").addEventListener("change",updateRoute);
$("fc-pod").addEventListener("input",function(){podSeq++;podMsg=addr.from?"Подача изменена вручную.":"";podErr=false;podHint.textContent=podMsg;podHint.className="fc-hint"});

$("fc-form").addEventListener("submit",function(e){e.preventDefault()});

function calc(){
  var h=Math.ceil(+$("fc-h").value),km=route?route.km:0,pod=+$("fc-pod").value||0,pts=stops.length;
  var out=$("fc-out");lastText="";
  if(!route&&(stops.length||$("fc-from").value.trim()||$("fc-to").value.trim()||$("fc-back").checked)){
    out.textContent="Стоимость появится после расчёта маршрута.";return;
  }
  if(!(h>0)){out.innerHTML='<p class="fc-err">Укажите время работы, минимум 1 час.</p>';return}
  var V=T.vehicles[+$("fc-veh").value||0],k="net",mult=1;
  var interOn=isInter(),rows,sum;
  if(interOn){
    var ikm=km;
    rows=[["Подача (включено 1 ч погрузки и 1 ч выгрузки)",T.inter.base[k]],["Пробег"+($("fc-back").checked?" с возвратом":"")+": "+ikm+" км × "+String(T.inter.km[k]).replace(".",",")+" ₽",ikm*T.inter.km[k]]];sum=rows[0][1]+rows[1][1];
  }else{
  var last=V.packs[V.packs.length-1],pk=null;
  V.packs.forEach(function(x){if(!pk&&x.h>=h)pk=x});
  if(!pk)pk=last;
  var best={p:pk,eh:Math.max(0,h-pk.h),ekm:Math.max(0,km-pk.km)};
  var p=best.p;rows=[["Тариф «"+p.h+" ч», включено "+p.km+" км",p[k]]];sum=p[k];
  if(best.eh){var a=best.eh*V.extraHour[k];rows.push(["Доп. часы: "+best.eh+" × "+fmt(V.extraHour[k]),a]);sum+=a}
  if(best.ekm){var b=best.ekm*V.extraKm[k];rows.push(["Доп. пробег: "+best.ekm+" км × "+V.extraKm[k]+" ₽",b]);sum+=b}
  }
  function add(label,val){if(val>0){val*=mult;rows.push([label,val]);sum+=val}}
  if(!interOn){podHint.textContent=podMsg;podHint.className=podErr?"fc-hint fc-err":"fc-hint"}
  if(!interOn)add("Подача: "+pod+" км × "+T.podachaKm+" ₽",pod*T.podachaKm);
  var t=+$("fc-tent").value;
  add(t===1?"Растентовка бок":"Растентовка верх",t===1?T.tentBok:t===2?T.tentTop:0);
  add("Доп. точки заезда: "+pts,pts*T.extraPoint);
  add("ДОПОГ",$("fc-adr").checked?T.adr:0);
  var nl=Math.max(0,Math.min(4,parseInt(($("fc-load")&&$("fc-load").value)||0,10)));
  if(nl>0){var lh=Math.max(h,(T.loader&&T.loader.minHours)||4),lr=(T.loader&&T.loader.rate)||950;add("Грузчики: "+nl+" × "+lh+" ч × "+fmt(lr),nl*lh*lr);}
  var head=[];
  if(addr.from||$("fc-from").value.trim())head.push("Погрузка: "+(addr.from?addr.from.full:$("fc-from").value.trim()));
  stops.forEach(function(key){head.push($("fc-"+key).parentElement.previousElementSibling.textContent+": "+addr[key].full)});
  if(addr.to||$("fc-to").value.trim())head.push("Выгрузка: "+(addr.to?addr.to.full:$("fc-to").value.trim()));
  if(route)head.push("Расстояние: "+route.km+" км"+($("fc-back").checked?", возврат к первой погрузке включён в пробег":""));
  if(route&&!interOn&&route.outside!==null)head.push(outsideNote.textContent);
  lastText="Заявка с сайта (предварительный расчёт)\n"+(head.length?head.join("\n")+"\n":"")+V.name+(interOn?", междугородний рейс":", "+h+" ч")+", пробег "+km+" км"+(pod&&!interOn?", подача "+pod+" км":"")+"\n"+rows.map(function(r){return r[0]+": "+fmt(r[1])}).join("\n")+"\nИтого: "+fmt(sum);
  var html='<div class="fc-total"><span>Итого</span><b>'+fmt(sum)+'</b></div><table>'+rows.map(function(r){return"<tr><td>"+esc(r[0])+"</td><td>"+fmt(r[1])+"</td></tr>"}).join("")+"</table>";
  if(interOn){
    html='<div class="fc-inter fc-inter-main"><b>Междугородний рейс ('+route.km+' км).</b> Подача '+fmt(T.inter.base[k])+' (включено 1 ч погрузки и 1 ч выгрузки) + '+String(T.inter.km[k]).replace('.',',')+' ₽/км'+($('fc-back').checked?' за весь маршрут с возвратом':'')+'. Точную стоимость подтвердит диспетчер. <a href="/mezhdugorodnie-perevozki/">Подробнее</a></div>'+html;
  }
  out.innerHTML=html;
}
$("fc-form").addEventListener("input",calc);$("fc-form").addEventListener("change",function(){if(!window.__fcUsed){window.__fcUsed=1;goal("calc_used")}calc()});
$("fc-send").addEventListener("click",function(){
  var st=$("fc-st"),btn=$("fc-send"),name=$("fc-name").value.trim(),tel=$("fc-tel").value.trim();
  st.className="fc-hint";
  if(!lastText){st.textContent="Сначала заполните параметры расчёта.";return}
  if(name.length<2){st.textContent="Укажите имя.";return}
  if(tel.replace(/\D/g,"").length<11){st.textContent="Укажите телефон полностью.";return}
  if(!$("fc-agree").checked){st.textContent="Подтвердите согласие на обработку данных.";return}
  var fd=new FormData();
  fd.append("action","fc_send");fd.append("name",name);fd.append("phone",tel);fd.append("calc",lastText);fd.append("website",$("fc-web").value);
  btn.disabled=true;btn.textContent="Отправляем…";
  fetch(FC_ENDPOINT,{method:"POST",body:fd,credentials:"same-origin"})
    .then(function(r){return r.json()})
    .then(function(j){if(j&&j.success){goal("calc_lead");st.className="fc-ok";st.textContent="Заявка отправлена. Менеджер свяжется с вами.";btn.textContent="Заявка отправлена"}else{throw new Error()}})
    .catch(function(){btn.disabled=false;btn.textContent="Отправить заявку";st.className="fc-err";st.textContent="Не удалось отправить заявку. Позвоните нам: +7 (495) 641-21-22.";});
});
updateRoute();
})();
