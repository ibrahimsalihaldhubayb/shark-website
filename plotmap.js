/* ══════════════════════════════════════════════
   SharkPlotMap — رسم قطع المشاريع على الخريطة الحقيقية (Leaflet)
   • القطعة لها مضلّع جغرافي u.g = [lat,lng,lat,lng,...]
   • أو نقطة على صورة المخطط (u.x,u.y %) + صورة مخطط مثبتة على الخريطة p.planCorners = [tlLat,tlLng,trLat,trLng,blLat,blLng]
   يحتاج Leaflet محمّل قبله.
   ══════════════════════════════════════════════ */
(function(){
  var COL={
    available:{fill:'#4fa776',line:'#2f7d52',label:'متاحة للبيع'},
    reserved: {fill:'#b3aea8',line:'#8c877f',label:'محجوزة'},
    sold:     {fill:'#c25b6e',line:'#983c4f',label:'مباعة'}
  };
  function st(u){ return COL[u&&u.status]?u.status:'available'; }
  /* ألوان استخدام الأرض (مثل لوحة المخطط) */
  var USE={res:{fill:'#f1e78a',line:'#c8bb52',label:'سكني'},mix:{fill:'#f6b69e',line:'#d48b6f',label:'سكني تجاري'},com:{fill:'#e8452e',line:'#b3301c',label:'تجاري'}};
  var MIX_AV={fill:'#d4a20f',line:'#9a7406',label:'متاحة — سكني تجاري'}, COM_AV={fill:'#b88600',line:'#7d5b00',label:'متاحة — تجاري'};
  function useOf(u){ var t=(u&&(u.use||u.type))||''; if(t==='com'||/^تجار/.test(t)) return 'com'; if(t==='mix'||/مختلط|سكني تجاري/.test(t)) return 'mix'; return 'res'; }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

  function corners(p){
    var c=p&&p.planCorners; if(!c||c.length!==6) return null;
    return {tl:[c[0],c[1]],tr:[c[2],c[3]],bl:[c[4],c[5]]};
  }
  /* نقطة على الصورة (0..1) ← إحداثيات */
  function imgToLatLng(c,x,y){
    return [c.tl[0]+x*(c.tr[0]-c.tl[0])+y*(c.bl[0]-c.tl[0]), c.tl[1]+x*(c.tr[1]-c.tl[1])+y*(c.bl[1]-c.tl[1])];
  }
  function unitShape(p,u){
    if(u.g&&u.g.length>=6){
      var a=[]; for(var i=0;i+1<u.g.length;i+=2) a.push([Number(u.g[i]),Number(u.g[i+1])]);
      return {type:'poly',latlngs:a};
    }
    var c=corners(p);
    if(c&&u.x!=null&&u.x!==''&&u.y!=null&&u.y!=='') return {type:'point',latlng:imgToLatLng(c,u.x/100,u.y/100)};
    return null;
  }
  function centroid(ll){ var a=0,b=0; ll.forEach(function(q){a+=q[0];b+=q[1];}); return [a/ll.length,b/ll.length]; }
  /* حدود المشروع / الصك: p.boundary = [{g:[lat,lng,...], name}] */
  function boundaryRings(p){
    return ((p&&p.boundary)||[]).map(function(b){ var g=b.g||[], a=[]; for(var i=0;i+1<g.length;i+=2) a.push([Number(g[i]),Number(g[i+1])]); return a; }).filter(function(a){ return a.length>=3; });
  }
  function hasPlots(p){ return !!(p&&(p.units||[]).some(function(u){return !!unitShape(p,u);})); }
  function hasGeo(p){ return hasPlots(p)||boundaryRings(p).length>0; }

  /* حدود المشروع على الخريطة */
  function bounds(p){
    var pts=[];
    (p.units||[]).forEach(function(u){ var s=unitShape(p,u); if(!s) return; if(s.type==='poly') pts=pts.concat(s.latlngs); else pts.push(s.latlng); });
    var c=corners(p); if(c){ pts.push(c.tl,c.tr,c.bl,[c.tr[0]+c.bl[0]-c.tl[0],c.tr[1]+c.bl[1]-c.tl[1]]); }
    boundaryRings(p).forEach(function(r){ pts=pts.concat(r); });
    return pts.length?L.latLngBounds(pts):null;
  }

  /* صورة مدوّرة/مائلة مثبتة بثلاث زوايا */
  var _Rot=null;
  function RotatedImage(url,c,opts){
    if(!_Rot){
      _Rot=L.Layer.extend({
        initialize:function(url,c,opts){ this._url=url; this._c=c; L.setOptions(this,opts||{}); },
        getPane:function(){ var m=this._map, nm=this.options.pane||'sharkPlan', zi=this.options.zIndex||350; return m.getPane(nm)||(function(){ var pn=m.createPane(nm); pn.style.zIndex=zi; pn.style.pointerEvents='none'; return pn; })(); },
        onAdd:function(map){
          var img=this._img=L.DomUtil.create('img','leaflet-image-layer leaflet-zoom-hide');
          img.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none;max-width:none;opacity:'+(this.options.opacity==null?1:this.options.opacity);
          img.onload=this._reset.bind(this); img.src=this._url;
          this.getPane().appendChild(img);
          map.on('zoomend viewreset',this._reset,this);
          this._reset();
        },
        onRemove:function(map){ L.DomUtil.remove(this._img); map.off('zoomend viewreset',this._reset,this); },
        setCorners:function(c){ this._c=c; this._reset(); return this; },
        setOpacity:function(o){ this.options.opacity=o; if(this._img) this._img.style.opacity=o; return this; },
        _reset:function(){
          var img=this._img, m=this._map; if(!img||!m) return;
          var w=img.naturalWidth, h=img.naturalHeight; if(!w||!h) return;
          img.style.width=w+'px'; img.style.height=h+'px';
          var tl=m.latLngToLayerPoint(this._c.tl), tr=m.latLngToLayerPoint(this._c.tr), bl=m.latLngToLayerPoint(this._c.bl);
          img.style.transform='matrix('+[(tr.x-tl.x)/w,(tr.y-tl.y)/w,(bl.x-tl.x)/h,(bl.y-tl.y)/h,tl.x,tl.y].join(',')+')';
        }
      });
    }
    return new _Rot(url,c,opts);
  }


  /* ── أطوال القطعة والكروكي ── */
  var DIRS=[{k:'n',ar:'شمال',arx:'شمالاً'},{k:'e',ar:'شرق',arx:'شرقاً'},{k:'s',ar:'جنوب',arx:'جنوباً'},{k:'w',ar:'غرب',arx:'غرباً'}];
  /* أمتار لكل درجة عند خط العرض (دقيقة على الإهليلج) */
  function mPerDeg(lat){ var r=lat*Math.PI/180; return {y:111132.954-559.822*Math.cos(2*r)+1.175*Math.cos(4*r), x:111412.84*Math.cos(r)-93.5*Math.cos(3*r)+.118*Math.cos(5*r)}; }
  /* إسقاط UTM (WGS84) — نفس نظام المخططات الهندسية والصكوك، فتطابق الأطوال والمساحات أرقام المخطط */
  function utm(lat,lng,zone){
    var a=6378137,f=1/298.257223563,e2=f*(2-f),ep2=e2/(1-e2),k0=.9996;
    var la=lat*Math.PI/180, lo=lng*Math.PI/180, lo0=((zone-1)*6-180+3)*Math.PI/180;
    var N=a/Math.sqrt(1-e2*Math.sin(la)*Math.sin(la)), T=Math.tan(la)*Math.tan(la), C=ep2*Math.cos(la)*Math.cos(la), A=Math.cos(la)*(lo-lo0);
    var M=a*((1-e2/4-3*e2*e2/64-5*e2*e2*e2/256)*la-(3*e2/8+3*e2*e2/32+45*e2*e2*e2/1024)*Math.sin(2*la)+(15*e2*e2/256+45*e2*e2*e2/1024)*Math.sin(4*la)-(35*e2*e2*e2/3072)*Math.sin(6*la));
    var x=k0*N*(A+(1-T+C)*A*A*A/6+(5-18*T+T*T+72*C-58*ep2)*Math.pow(A,5)/120)+500000;
    var y=k0*(M+N*Math.tan(la)*(A*A/2+(5-T+9*C+4*C*C)*Math.pow(A,4)/24+(61-58*T+T*T+600*C-330*ep2)*Math.pow(A,6)/720));
    return [x,y];
  }
  function toXY(ll,lat0,zone){
    if(!zone){ var lg=0; ll.forEach(function(q){lg+=q[1];}); zone=Math.floor((lg/ll.length+180)/6)+1; }
    return ll.map(function(q){ return utm(q[0],q[1],zone); });
  }
  function areaXY(xy){ var a=0; for(var i=0;i<xy.length;i++){ var p=xy[i],q=xy[(i+1)%xy.length]; a+=p[0]*q[1]-q[0]*p[1]; } return Math.abs(a/2); }
  function segDist(p,a,b){ var dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L:0; t=Math.max(0,Math.min(1,t)); var x=a[0]+t*dx-p[0],y=a[1]+t*dy-p[1]; return Math.sqrt(x*x+y*y); }
  /**
   * أطوال أضلاع القطعة واتجاهاتها وحدودها (قطعة مجاورة أو شارع).
   * all = قائمة القطع لاكتشاف الجيران (اختياري)
   */
  function dims(p,u,all){
    var s=unitShape(p,u); if(!s||s.type!=='poly') return null;
    return ringDims(s.latlngs,p,u,all);
  }
  /* أطوال حدود الأرض (الصك) */
  function boundaryDims(p,i){ var r=boundaryRings(p)[i||0]; if(!r) return null; var d=ringDims(r,p,{id:'__b'+i,no:''},null); d.large=true; d.streets=null; return d; }
  function ringDims(ll,p,u,all){
    var lat0=ll[0][0], zn=Math.floor((ll[0][1]+180)/6)+1, xy=toXY(ll,lat0,zn), n=xy.length;
    var cx=0,cy=0; xy.forEach(function(q){cx+=q[0];cy+=q[1];}); cx/=n; cy/=n;
    var others=[];
    (all||[]).forEach(function(o){ if(o===u||o.id===u.id) return; var so=unitShape(p,o); if(so&&so.type==='poly') others.push({u:o,xy:toXY(so.latlngs,lat0,zn)}); });
    var edges=[];
    for(var i=0;i<n;i++){
      var a=xy[i], b=xy[(i+1)%n], len=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(len<.3) continue;
      var m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
      var ang=Math.atan2(m[0]-cx,m[1]-cy)*180/Math.PI; if(ang<0) ang+=360;
      var dir=DIRS[Math.round(ang/90)%4];
      var nb=null;
      for(var j=0;j<others.length&&!nb;j++){ var oxy=others[j].xy; for(var k=0;k<oxy.length;k++){ if(segDist(m,oxy[k],oxy[(k+1)%oxy.length])<1.2){ nb=others[j].u; break; } } }
      var eang=Math.abs(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI)%90;
      edges.push({len:len,dir:dir,neighbor:nb,a:a,b:b,ll:[ll[i],ll[(i+1)%n]],chamfer:!nb&&len<7&&eang>20&&eang<70});
    }
    var area=areaXY(xy), large=area>10000||edges.length>10;
    var streets=large?null:edges.filter(function(e){return !e.neighbor&&!e.chamfer;}).length;
    return {edges:edges,area:area,xy:xy,c:[cx,cy],streets:streets,large:large,per:edges.reduce(function(a,e){return a+e.len;},0)};
  }
  function fmtLen(v){ return (Math.round(v*100)/100).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}); }
  function borderText(e,u,d){
    if(e.neighbor) return 'قطعة '+e.neighbor.no;
    if(d&&d.large) return '—';
    if(e.chamfer) return 'شطفة';
    return 'شارع'+(u.street&&d&&d.streets===1?' عرض '+u.street+' م':'');
  }
  /* كروكي SVG للقطعة (الشمال للأعلى) */
  function croquisSVG(d,u,opt){
    opt=opt||{}; var W=opt.w||330, H=opt.h||260, padX=86, padY=52;
    var xs=d.xy.map(function(q){return q[0];}), ys=d.xy.map(function(q){return q[1];});
    var minx=Math.min.apply(null,xs), maxx=Math.max.apply(null,xs), miny=Math.min.apply(null,ys), maxy=Math.max.apply(null,ys);
    var sc=Math.min((W-2*padX)/Math.max(maxx-minx,1),(H-2*padY)/Math.max(maxy-miny,1));
    var ox=(W-(maxx-minx)*sc)/2, oy=(H-(maxy-miny)*sc)/2;
    function P(q){ return [ox+(q[0]-minx)*sc, H-(oy+(q[1]-miny)*sc)]; }
    var k=COL[st(u)], pts=d.xy.map(P), C=P(d.c);
    var svg='<svg viewBox="0 0 '+W+' '+H+'" width="100%" style="max-width:'+W+'px;display:block;margin:0 auto;font-family:Cairo,Tahoma,sans-serif" xmlns="http://www.w3.org/2000/svg">';
    svg+='<polygon points="'+pts.map(function(q){return q[0].toFixed(1)+','+q[1].toFixed(1);}).join(' ')+'" fill="'+k.fill+'" fill-opacity=".22" stroke="'+k.line+'" stroke-width="2"/>';
    d.edges.forEach(function(e){
      var a=P(e.a), b=P(e.b), mx=(a[0]+b[0])/2, my=(a[1]+b[1])/2;
      var vx=mx-C[0], vy=my-C[1], vl=Math.hypot(vx,vy)||1; vx/=vl; vy/=vl;
      // اتجاه عمودي على الضلع للخارج
      var ex=b[0]-a[0], ey=b[1]-a[1], el=Math.hypot(ex,ey)||1, nx=-ey/el, ny=ex/el; if(nx*vx+ny*vy<0){ nx=-nx; ny=-ny; }
      if(d.edges.length>6&&e.len<d.per*.07) return;
      var big=e.len>=7||!e.chamfer, side=Math.abs(nx)>Math.abs(ny), t1x,t1y,t2x,t2y;
      if(side){ var off=big?34:22; t1x=t2x=mx+nx*off; t1y=my-3; t2y=my+11; }
      else { t1x=t2x=mx+nx*8; if(ny>0){ t1y=my+17; t2y=my+30; } else { t1y=my-7; t2y=my-21; } }
      svg+='<text x="'+t1x.toFixed(1)+'" y="'+t1y.toFixed(1)+'" text-anchor="middle" font-size="'+(big?12:10)+'" font-weight="800" fill="#1a1a22" direction="rtl">'+fmtLen(e.len)+' م</text>';
      if((big||!e.chamfer)&&!d.large) svg+='<text x="'+t2x.toFixed(1)+'" y="'+t2y.toFixed(1)+'" text-anchor="middle" font-size="10" fill="'+(e.neighbor?'#7a7670':'#2563eb')+'" direction="rtl">'+esc(borderText(e,u,d))+'</text>';
    });
    svg+='<text x="'+C[0].toFixed(1)+'" y="'+(C[1]-2).toFixed(1)+'" text-anchor="middle" font-size="16" font-weight="900" fill="#1a1a22">'+esc(u.no)+'</text>';
    svg+='<text x="'+C[0].toFixed(1)+'" y="'+(C[1]+15).toFixed(1)+'" text-anchor="middle" font-size="11" fill="#57524b">'+fmtLen(d.area)+' م²</text>';
    svg+='<g transform="translate('+(W-22)+',24)"><path d="M0,-14 L6,6 L0,2 L-6,6 Z" fill="#1a1a22"/><text y="-17" text-anchor="middle" font-size="10" font-weight="800" fill="#1a1a22">N</text></g>';
    return svg+'</svg>';
  }
  /* جدول الحدود والأطوال */
  function dimsTable(d,u){
    var order={n:0,s:1,e:2,w:3};
    var rows=d.edges.slice().sort(function(x,y){ return order[x.dir.k]-order[y.dir.k]; });
    return '<table style="width:100%;border-collapse:collapse;font-size:12.5px">'
      +'<tr style="color:#7a7670;font-size:11px"><td style="padding:4px 6px">الحد</td><td style="padding:4px 6px">الطول (م)</td><td style="padding:4px 6px">يحده</td></tr>'
      +rows.map(function(e){ return '<tr style="border-top:1px solid rgba(128,128,128,.18)"><td style="padding:6px;font-weight:800">'+e.dir.arx+'</td><td style="padding:6px;font-weight:800">'+fmtLen(e.len)+'</td><td style="padding:6px">'+esc(borderText(e,u,d))+'</td></tr>'; }).join('')
      +'</table>';
  }


  /* مستطيل محيط بأصغر مساحة (لوضع صورة المرفق باتجاهه) */
  function obb(ll){
    var lat0=0,lng0=0; ll.forEach(function(q){lat0+=q[0];lng0+=q[1];}); lat0/=ll.length; lng0/=ll.length;
    var k=mPerDeg(lat0), P=ll.map(function(q){ return [(q[1]-lng0)*k.x,(q[0]-lat0)*k.y]; }), best=null;
    for(var i=0;i<P.length;i++){
      var a=P[i], b=P[(i+1)%P.length], th=Math.atan2(b[1]-a[1],b[0]-a[0]), c=Math.cos(th), s=Math.sin(th);
      var u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
      P.forEach(function(q){ var u=q[0]*c+q[1]*s, v=-q[0]*s+q[1]*c; u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v); });
      var ar=(u1-u0)*(v1-v0); if(!best||ar<best.ar) best={ar:ar,th:th,u0:u0,u1:u1,v0:v0,v1:v1};
    }
    if(!best) return null;
    var c2=Math.cos(best.th), s2=Math.sin(best.th);
    function back(u,v){ var x=u*c2-v*s2, y=u*s2+v*c2; return [lat0+y/k.y,lng0+x/k.x]; }
    return {w:best.u1-best.u0,h:best.v1-best.v0,tl:back(best.u0,best.v1),tr:back(best.u1,best.v1),bl:back(best.u0,best.v0)};
  }
  function rnd(seed){ var s=seed*9301+49297; return function(){ s=(s*9301+49297)%233280; return s/233280; }; }
  /* رسمة حديقة بمقاس w×h متر */
  function gardenSVG(w,h,seed){
    var S=Math.max(2,Math.min(10,1400/Math.max(w,h))), W=Math.round(w*S), H=Math.round(h*S), R=rnd(seed), o=[];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">');
    o.push('<defs><radialGradient id="t" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#9fd67a"/><stop offset=".55" stop-color="#4f9a3a"/><stop offset="1" stop-color="#2d6a24"/></radialGradient>'
      +'<radialGradient id="t2" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#b9e08a"/><stop offset=".6" stop-color="#6aae45"/><stop offset="1" stop-color="#3b7d2c"/></radialGradient>'
      +'<pattern id="g" width="'+(6*S)+'" height="'+(6*S)+'" patternUnits="userSpaceOnUse"><rect width="'+(6*S)+'" height="'+(6*S)+'" fill="#7cbf5c"/><circle cx="'+(1.5*S)+'" cy="'+(2*S)+'" r="'+(.35*S)+'" fill="#8fcd6c"/><circle cx="'+(4.2*S)+'" cy="'+(4.6*S)+'" r="'+(.3*S)+'" fill="#6fb14f"/></pattern></defs>');
    o.push('<rect width="'+W+'" height="'+H+'" fill="url(#g)"/>');
    o.push('<rect x="'+S+'" y="'+S+'" width="'+(W-2*S)+'" height="'+(H-2*S)+'" fill="none" stroke="#3d7d2f" stroke-width="'+(1.6*S)+'" stroke-dasharray="'+(1.2*S)+' '+(.5*S)+'"/>');
    var pw=Math.max(1.6,Math.min(w,h)*.07)*S;
    o.push('<path d="M0 '+(H*.72)+' C '+(W*.3)+' '+(H*.4)+', '+(W*.55)+' '+(H*.95)+', '+W+' '+(H*.3)+'" fill="none" stroke="#e8d9b5" stroke-width="'+pw+'" stroke-linecap="round"/>');
    o.push('<path d="M'+(W*.5)+' 0 C '+(W*.42)+' '+(H*.35)+', '+(W*.62)+' '+(H*.6)+', '+(W*.48)+' '+H+'" fill="none" stroke="#e8d9b5" stroke-width="'+(pw*.8)+'" stroke-linecap="round"/>');
    var pr=Math.min(w,h)*.12*S; o.push('<circle cx="'+(W*.5)+'" cy="'+(H*.55)+'" r="'+pr+'" fill="#efe3c6" stroke="#cdb78a" stroke-width="'+(.4*S)+'"/><circle cx="'+(W*.5)+'" cy="'+(H*.55)+'" r="'+(pr*.45)+'" fill="#7cc7e8" stroke="#fff" stroke-width="'+(.3*S)+'"/>');
    for(var f=0;f<Math.round(w*h/120);f++){ var fx=R()*W, fy=R()*H; o.push('<circle cx="'+fx.toFixed(1)+'" cy="'+fy.toFixed(1)+'" r="'+(.45*S).toFixed(1)+'" fill="'+(R()<.5?'#f6b3c8':'#f7e27a')+'"/>'); }
    var n=Math.round(w*h/34);
    for(var i=0;i<n;i++){
      var x=(R()*.9+.05)*W, y=(R()*.9+.05)*H, r=(1.4+R()*1.5)*S;
      if(Math.abs(y-(H*.72+(H*.3-H*.72)*x/W))<pw*1.3&&R()<.8) continue;
      o.push('<circle cx="'+(x+r*.25).toFixed(1)+'" cy="'+(y+r*.3).toFixed(1)+'" r="'+r.toFixed(1)+'" fill="rgba(0,0,0,.22)"/>');
      o.push('<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="url(#'+(R()<.5?'t':'t2')+')"/>');
    }
    o.push('</svg>'); return o.join('');
  }
  /* رسمة مسجد من الأعلى بمقاس w×h متر */
  function mosqueSVG(w,h,big){
    var S=Math.max(3,Math.min(14,1200/Math.max(w,h))), W=Math.round(w*S), H=Math.round(h*S), m=Math.min(W,H), o=[];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">');
    o.push('<defs><radialGradient id="d" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#c9f2d3"/><stop offset=".35" stop-color="#4cc173"/><stop offset="1" stop-color="#1e7a45"/></radialGradient>'
      +'<radialGradient id="d2" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#d9f7e0"/><stop offset=".4" stop-color="#5ccc82"/><stop offset="1" stop-color="#2a8a52"/></radialGradient>'
      +'<pattern id="tile" width="'+(2*S)+'" height="'+(2*S)+'" patternUnits="userSpaceOnUse"><rect width="'+(2*S)+'" height="'+(2*S)+'" fill="#f1e7d3"/><path d="M0 0L'+(2*S)+' '+(2*S)+'M'+(2*S)+' 0L0 '+(2*S)+'" stroke="#e3d4b6" stroke-width="'+(.15*S)+'"/></pattern></defs>');
    o.push('<rect width="'+W+'" height="'+H+'" fill="url(#tile)" stroke="#8a6a46" stroke-width="'+(.8*S)+'"/>');
    var hx=W*.1, hy=H*.12, hw=W*.8, hh=H*.56;
    o.push('<rect x="'+hx+'" y="'+hy+'" width="'+hw+'" height="'+hh+'" rx="'+(.6*S)+'" fill="#e2cfa8" stroke="#a88456" stroke-width="'+(.5*S)+'"/>');
    for(var i=1;i<6;i++) o.push('<line x1="'+(hx+hw*i/6)+'" y1="'+hy+'" x2="'+(hx+hw*i/6)+'" y2="'+(hy+hh)+'" stroke="#cfb88c" stroke-width="'+(.25*S)+'"/>');
    var cx=hx+hw/2, cy=hy+hh/2, dr=Math.min(hw,hh)*(big?.36:.32);
    o.push('<circle cx="'+(cx+dr*.12)+'" cy="'+(cy+dr*.14)+'" r="'+dr+'" fill="rgba(0,0,0,.22)"/>');
    o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+dr+'" fill="url(#d)" stroke="#16683a" stroke-width="'+(.35*S)+'"/>');
    for(var a=0;a<8;a++){ var an=a*Math.PI/4; o.push('<line x1="'+cx+'" y1="'+cy+'" x2="'+(cx+Math.cos(an)*dr*.95)+'" y2="'+(cy+Math.sin(an)*dr*.95)+'" stroke="rgba(255,255,255,.25)" stroke-width="'+(.18*S)+'"/>'); }
    o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+(dr*.14)+'" fill="#e8c55a" stroke="#a8862a" stroke-width="'+(.12*S)+'"/>');
    if(big){ [[.22,.3],[.78,.3],[.22,.7],[.78,.7]].forEach(function(q){ o.push('<circle cx="'+(hx+hw*q[0])+'" cy="'+(hy+hh*q[1])+'" r="'+(dr*.32)+'" fill="url(#d2)" stroke="#16683a" stroke-width="'+(.25*S)+'"/>'); }); }
    var mr=Math.max(1.4*S,m*.06), mx=W*.9-mr, my=H*.9-mr;
    o.push('<circle cx="'+(mx+mr*.2)+'" cy="'+(my+mr*.25)+'" r="'+mr+'" fill="rgba(0,0,0,.25)"/><circle cx="'+mx+'" cy="'+my+'" r="'+mr+'" fill="#f3ead6" stroke="#a88456" stroke-width="'+(.3*S)+'"/><circle cx="'+mx+'" cy="'+my+'" r="'+(mr*.55)+'" fill="url(#d2)"/>');
    [[.18,.84],[.36,.88],[.54,.84]].forEach(function(q){ var px=W*q[0], py=H*q[1], pr=Math.max(.9*S,m*.035);
      for(var k=0;k<6;k++){ var an=k*Math.PI/3; o.push('<ellipse cx="'+(px+Math.cos(an)*pr*.6)+'" cy="'+(py+Math.sin(an)*pr*.6)+'" rx="'+(pr*.65)+'" ry="'+(pr*.22)+'" transform="rotate('+(k*60)+' '+(px+Math.cos(an)*pr*.6)+' '+(py+Math.sin(an)*pr*.6)+')" fill="#4f9a3a"/>'); }
      o.push('<circle cx="'+px+'" cy="'+py+'" r="'+(pr*.22)+'" fill="#7a5a2e"/>'); });
    o.push('</svg>'); return o.join('');
  }


  /* رسمة مدرسة من الأعلى: مبنى على شكل حرف L، ملعب، ساحة، أشجار */
  function schoolSVG(w,h,girls,seed){
    var S=Math.max(2,Math.min(10,1300/Math.max(w,h))), W=Math.round(w*S), H=Math.round(h*S), R=rnd(seed+31), o=[];
    var roof=girls?'#d8c4e6':'#c9d6ec', roofL=girls?'#9f82b8':'#7d93bd', acc=girls?'#b77fd0':'#4f7fc8';
    o.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">');
    o.push('<defs><pattern id="pv" width="'+(3*S)+'" height="'+(3*S)+'" patternUnits="userSpaceOnUse"><rect width="'+(3*S)+'" height="'+(3*S)+'" fill="#eee6d6"/><rect width="'+(1.5*S)+'" height="'+(1.5*S)+'" fill="#e4dac6"/></pattern>'
      +'<radialGradient id="tr" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#a6db80"/><stop offset=".6" stop-color="#58a23f"/><stop offset="1" stop-color="#2f6e25"/></radialGradient></defs>');
    o.push('<rect width="'+W+'" height="'+H+'" fill="url(#pv)" stroke="#8d8370" stroke-width="'+(.8*S)+'"/>');
    var bw=W*.32, bh=H*.86, bx=W*.06, by=H*.07;
    o.push('<rect x="'+(bx+.8*S)+'" y="'+(by+1*S)+'" width="'+bw+'" height="'+bh+'" fill="rgba(0,0,0,.2)"/><rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" fill="'+roof+'" stroke="'+roofL+'" stroke-width="'+(.5*S)+'"/>');
    o.push('<rect x="'+(bx+.8*S)+'" y="'+(by+1*S)+'" width="'+(W*.52)+'" height="'+(H*.24)+'" fill="rgba(0,0,0,.2)"/><rect x="'+bx+'" y="'+by+'" width="'+(W*.52)+'" height="'+(H*.24)+'" fill="'+roof+'" stroke="'+roofL+'" stroke-width="'+(.5*S)+'"/>');
    for(var i=1;i<8;i++) o.push('<line x1="'+(bx+bw*.15)+'" y1="'+(by+bh*i/8)+'" x2="'+(bx+bw*.85)+'" y2="'+(by+bh*i/8)+'" stroke="'+roofL+'" stroke-opacity=".45" stroke-width="'+(.25*S)+'"/>');
    for(var j=0;j<4;j++) o.push('<rect x="'+(bx+bw*.25+j*bw*.14)+'" y="'+(by+H*.08)+'" width="'+(bw*.08)+'" height="'+(H*.08)+'" fill="#f4f4f4" stroke="'+roofL+'" stroke-width="'+(.15*S)+'"/>');
    var fx=W*.46, fy=H*.38, fw=W*.48, fh=H*.5;
    o.push('<rect x="'+fx+'" y="'+fy+'" width="'+fw+'" height="'+fh+'" rx="'+(1*S)+'" fill="#5fae4b" stroke="#fff" stroke-width="'+(.5*S)+'"/>');
    o.push('<rect x="'+(fx+fw*.08)+'" y="'+(fy+fh*.1)+'" width="'+(fw*.84)+'" height="'+(fh*.8)+'" fill="none" stroke="#fff" stroke-width="'+(.35*S)+'"/>');
    o.push('<line x1="'+(fx+fw/2)+'" y1="'+(fy+fh*.1)+'" x2="'+(fx+fw/2)+'" y2="'+(fy+fh*.9)+'" stroke="#fff" stroke-width="'+(.35*S)+'"/><circle cx="'+(fx+fw/2)+'" cy="'+(fy+fh/2)+'" r="'+(Math.min(fw,fh)*.14)+'" fill="none" stroke="#fff" stroke-width="'+(.35*S)+'"/>');
    var cx=W*.7, cy=H*.2; o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+(Math.min(W,H)*.06)+'" fill="'+acc+'" stroke="#fff" stroke-width="'+(.4*S)+'"/>');
    for(var t=0;t<Math.max(4,Math.round((w+h)/8));t++){ var side=R(), x,y; if(side<.5){ x=fx+R()*fw; y=(R()<.5?fy-2.2*S:fy+fh+2.2*S); } else { x=(R()<.5?fx-2.2*S:fx+fw+2.2*S); y=fy+R()*fh; }
      if(x<0||y<0||x>W||y>H) continue; var r=(1.1+R()*.8)*S; o.push('<circle cx="'+(x+r*.25)+'" cy="'+(y+r*.3)+'" r="'+r+'" fill="rgba(0,0,0,.2)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#tr)"/>'); }
    o.push('</svg>'); return o.join('');
  }
  /* رسمة مركز صحي من الأعلى: مبنى بعلامة طبية، مدخل إسعاف، مواقف، أشجار */
  function healthSVG(w,h){
    var S=Math.max(2,Math.min(10,1300/Math.max(w,h))), W=Math.round(w*S), H=Math.round(h*S), o=[];
    o.push('<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">');
    o.push('<defs><radialGradient id="tr" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#a6db80"/><stop offset=".6" stop-color="#58a23f"/><stop offset="1" stop-color="#2f6e25"/></radialGradient></defs>');
    o.push('<rect width="'+W+'" height="'+H+'" fill="#e9eef0" stroke="#8fa3ad" stroke-width="'+(.8*S)+'"/>');
    var px=W*.06, pw=W*.88, py=H*.74, ph=H*.2; o.push('<rect x="'+px+'" y="'+py+'" width="'+pw+'" height="'+ph+'" fill="#8d9296"/>');
    for(var i=1;i<10;i++) o.push('<line x1="'+(px+pw*i/10)+'" y1="'+py+'" x2="'+(px+pw*i/10)+'" y2="'+(py+ph*.55)+'" stroke="#fff" stroke-width="'+(.2*S)+'"/>');
    var bx=W*.12, by=H*.1, bw=W*.76, bh=H*.56;
    o.push('<rect x="'+(bx+1*S)+'" y="'+(by+1.2*S)+'" width="'+bw+'" height="'+bh+'" rx="'+(.8*S)+'" fill="rgba(0,0,0,.22)"/><rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+bh+'" rx="'+(.8*S)+'" fill="#ffffff" stroke="#9fb6c1" stroke-width="'+(.5*S)+'"/>');
    o.push('<rect x="'+(bx+bw*.06)+'" y="'+(by+bh*.08)+'" width="'+(bw*.88)+'" height="'+(bh*.84)+'" rx="'+(.6*S)+'" fill="#eaf6f6" stroke="#c7dfe1" stroke-width="'+(.3*S)+'"/>');
    var cx=bx+bw/2, cy=by+bh/2, c=Math.min(bw,bh)*.34, t=c*.34;
    o.push('<circle cx="'+cx+'" cy="'+cy+'" r="'+(c*.78)+'" fill="#ffffff" stroke="#d9534f" stroke-width="'+(.4*S)+'"/>');
    o.push('<rect x="'+(cx-t/2)+'" y="'+(cy-c/2)+'" width="'+t+'" height="'+c+'" fill="#e04848"/><rect x="'+(cx-c/2)+'" y="'+(cy-t/2)+'" width="'+c+'" height="'+t+'" fill="#e04848"/>');
    o.push('<rect x="'+(bx+bw*.78)+'" y="'+(by+bh)+'" width="'+(bw*.16)+'" height="'+(H*.05)+'" fill="#f2c94c"/>');
    [[.05,.08],[.95,.08],[.05,.62],[.95,.62]].forEach(function(q){ var x=W*q[0], y=H*q[1], r=Math.max(1.1*S,Math.min(W,H)*.04); o.push('<circle cx="'+(x+r*.25)+'" cy="'+(y+r*.3)+'" r="'+r+'" fill="rgba(0,0,0,.2)"/><circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#tr)"/>'); });
    o.push('</svg>'); return o.join('');
  }


  var GSV='<svg width="SZ" height="SZ" viewBox="0 0 24 24" fill="none" stroke="#2a3d35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">';
  var GICON={
    mosque:GSV+'<path d="M4 21V11M20 21V11M4 11l1-2 1 2M18 11l1-2 1 2"/><path d="M7 21v-6a5 5 0 0 1 10 0v6"/><path d="M12 7.5V5"/><path d="M2 21h20M10 21v-3a2 2 0 0 1 4 0v3"/></svg>',
    school:GSV+'<path d="M3 21h18M5 21V10l7-4 7 4v11"/><path d="M12 3v3M9 21v-5h6v5M8 12h2M14 12h2"/></svg>',
    health:GSV+'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M12 9v8M8 13h8"/></svg>',
    public:GSV+'<path d="M3 21h18M4 10h16L12 4zM6 10v9M10 10v9M14 10v9M18 10v9"/></svg>',
    garden:GSV+'<path d="M12 22v-7"/><path d="M12 15a5 5 0 1 0-4.6-7A4 4 0 0 0 12 15z"/><path d="M4 22h16M17 15v7M15 18h4"/></svg>',
    flood:GSV+'<path d="M3 15c2 0 2-1.5 4.5-1.5S9.5 15 12 15s2.5-1.5 4.5-1.5S19 15 21 15M3 19c2 0 2-1.5 4.5-1.5S9.5 19 12 19s2.5-1.5 4.5-1.5S19 19 21 19M12 3l3 5a3 3 0 1 1-6 0z"/></svg>'
  };
  GICON.lake=GICON.flood;

  /**
   * يرسم قطع مشروع على الخريطة.
   * opts: onClick(u,layer), planUrl, planOpacity, labelZoom, minZoom
   */
  function render(map,p,opts){
    opts=opts||{};
    var renderer=L.canvas({padding:.4,tolerance:3});
    var group=L.featureGroup(), byId={}, centers={}, labels=L.layerGroup(), overlay=null;
    var c=corners(p);
    if(opts.planUrl&&c){ overlay=RotatedImage(opts.planUrl,c,{opacity:opts.planOpacity==null?.55:opts.planOpacity}); }

    var GT=(opts.theme||p.theme||window.SHARK_THEME||'green')==='green';
    var _mode=opts.colorBy||'status';
    function styleOf(u,dim,sel){
      if(_mode==='use'){
        var k2=USE[useOf(u)], av=st(u)==='available';
        return {color:sel?'#111':(av?'#2f8a55':k2.line),weight:sel?3:(av?2:.8),opacity:dim?.35:1,fillColor:k2.fill,fillOpacity:dim?.2:1};
      }
      if(GT){
        var su=st(u), com=useOf(u)!=='res', base=com?'#8a7550':'#f1e8cf';
        if(su==='available') return {color:sel?'#e0b84a':'#ffffff',weight:sel?3:.8,opacity:dim?.35:.9,fillColor:base,fillOpacity:dim?.25:1};
        if(su==='reserved') return {color:'#ffffff',weight:.8,opacity:dim?.3:.7,fillColor:'#b9c2bc',fillOpacity:dim?.2:.85};
        return {color:sel?'#e0b84a':'#d9e3dd',weight:sel?3:.6,opacity:dim?.25:.45,fillColor:base,fillOpacity:dim?.08:.22};
      }
      var uu=useOf(u), k=st(u)==='available'&&uu!=='res'?(uu==='com'?COM_AV:MIX_AV):COL[st(u)];
      return {color:sel?'#111':k.line,weight:sel?3:1,opacity:dim?.35:1,fillColor:k.fill,fillOpacity:dim?.15:.9};
    }
    (p.units||[]).forEach(function(u){
      var s=unitShape(p,u); if(!s) return;
      var lyr, k=COL[st(u)];
      if(s.type==='poly'){ lyr=L.polygon(s.latlngs,L.extend({renderer:renderer},styleOf(u))); centers[u.id]=centroid(s.latlngs); }
      else { lyr=L.circleMarker(s.latlng,{renderer:renderer,radius:8,color:'#fff',weight:1.5,fillColor:k.fill,fillOpacity:1}); centers[u.id]=s.latlng; }
      lyr._unit=u;
      lyr.on('click',function(e){ L.DomEvent.stopPropagation(e); if(opts.onClick) opts.onClick(u,lyr); });
      group.addLayer(lyr); byId[u.id]=lyr;
    });

    var _dim=null, _sel=null, shown=false;
    function restyle(id){
      var lyr=byId[id]; if(!lyr) return; var u=lyr._unit;
      var dim=_dim?!_dim(u):false, sel=_sel===id;
      if(lyr.setStyle&&lyr instanceof L.Polygon) lyr.setStyle(styleOf(u,dim,sel));
      else { var k=COL[st(u)]; lyr.setStyle({fillColor:k.fill,fillOpacity:dim?.25:1,color:sel?'#111':'#fff',weight:sel?3:1.5,opacity:dim?.4:1}); if(lyr.setRadius) lyr.setRadius(sel?10:8); }
    }
    function updLabels(){
      labels.clearLayers();
      if(!shown||map.getZoom()<(opts.labelZoom||18)) return;
      var b=map.getBounds().pad(.15), n=0;
      Object.keys(byId).forEach(function(id){
        var ll=centers[id]; if(!ll||!b.contains(ll)||n>600) return; n++;
        var u=byId[id]._unit;
        labels.addLayer(L.marker(ll,{interactive:false,keyboard:false,icon:L.divIcon({className:'plot-lbl'+(GT?(st(u)==='available'?(useOf(u)!=='res'?' g-com':' g-av'):' g-sd'):''),iconSize:null,html:'<span>'+esc(u.no)+'</span>'})}));
      });
    }
    var dimL=L.layerGroup();
    function updDims(){
      dimL.clearLayers();
      if(!_sel||!shown||map.getZoom()<(opts.dimZoom||17)) return;
      var u=byId[_sel]&&byId[_sel]._unit, d=u&&dims(p,u,null); if(!d) return;
      d.edges.forEach(function(e){
        var m=[(e.ll[0][0]+e.ll[1][0])/2,(e.ll[0][1]+e.ll[1][1])/2];
        dimL.addLayer(L.marker(m,{interactive:false,keyboard:false,icon:L.divIcon({className:'plot-dim',iconSize:null,html:'<span>'+fmtLen(e.len)+'م</span>'})}));
      });
    }
    if(!document.getElementById('shark-dim-css')){ var dcs=document.createElement('style'); dcs.id='shark-dim-css'; dcs.textContent='.plot-dim span{display:block;transform:translate(-50%,-50%);background:#1a1a22;color:#fff;font:800 10px Cairo,Tahoma,sans-serif;padding:1px 6px;border-radius:8px;white-space:nowrap;direction:rtl;pointer-events:none;box-shadow:0 1px 4px rgba(0,0,0,.3)}.plot-dim.bnd span{background:#b8922a;color:#fff}'; document.head.appendChild(dcs); }
    function vis(){
      var want=map.getZoom()>=(opts.minZoom||0);
      if(want&&!shown){ if(overlay) overlay.addTo(map); group.addTo(map); labels.addTo(map); dimL.addTo(map); shown=true; }
      else if(!want&&shown){ if(overlay) map.removeLayer(overlay); map.removeLayer(group); map.removeLayer(labels); map.removeLayer(dimL); shown=false; }
      updLabels(); updDims();
    }
    /* المرافق والشوارع من ملف المخطط: p.features=[{t,n,g}] و p.streets=[{s,p:[lat,lng],r}] */
    var FKG={mosque:{f:'#d7d08a',l:'#ffffff'},school:{f:'#a89884',l:'#ffffff'},health:{f:'#eab8c6',l:'#ffffff'},public:{f:'#b8c8d4',l:'#ffffff'},
      garden:{f:'#9cc6a5',l:'#ffffff'},parking:{f:'#1e4a3f',l:'#2b5a4e'},lake:{f:'#8fbccb',l:'#ffffff'},flood:{f:'#8fbccb',l:'#ffffff'},walk:{f:'#123a30',l:'#123a30'},road:{f:'#123a30',l:'#123a30'},
      asphalt:{f:'#2e3633',l:'#2e3633'},median:{f:'#3f7a55',l:'#2f6644'},sidewalk:{f:'#1f4a3e',l:'#1f4a3e'}};
    var FK={mosque:{f:'#9b7d60',l:'#5e4630',w:2},school:{f:'#8191ca',l:'#6474b0'},health:{f:'#e3f5f4',l:'#a9cfcc'},
      public:{f:'#4c72c2',l:'#3a5ea8'},garden:{f:'#2f5a26',l:'#6aa84f',w:2},parking:{f:'#8e9194',l:'#7b7e81'},
      lake:{f:'#64bfe9',l:'#3fa3d1'},flood:{f:'#64bfe9',l:'#3fa3d1'},walk:{f:'#d9d1bf',l:'#c8bea8'},road:{f:'#6d6f72',l:'#5d5f62'},asphalt:{f:'#45484b',l:'#45484b'},median:{f:'#6aa84f',l:'#4f8a3a'},sidewalk:{f:'#c9c2b0',l:'#c9c2b0'}};
    /* نص المرفق كما في لوحة المخطط */
    function featText(f){
      var n=f.n||'';
      if(f.t==='mosque') return n==='جامع'?'جامع':'مسجد<br>وملحقاته';
      if(f.t==='school') return /بنات/.test(n)?'مرفق تعليمي<br>بنات':(/بنين/.test(n)?'مرفق تعليمي<br>بنين':'مرفق تعليمي');
      if(f.t==='health') return 'مركز صحي';
      if(f.t==='public') return 'مرفق عام';
      if(f.t==='parking') return 'مواقف سيارات';
      if(f.t==='flood'||f.t==='lake') return 'تجميع سيول';
      return '';
    }
    var DOME='<svg width="26" height="20" viewBox="0 0 26 20" style="display:block;margin:3px auto 0"><rect x="20" y="3" width="3" height="15" rx="1" fill="#3f8f3a"/><path d="M21.5 0l1.6 3h-3.2z" fill="#3f8f3a"/><path d="M10 3.2c.5 0 .8.4.8.8v.7c3.6 1 6.2 3.7 6.2 7V14H3v-2.3c0-3.3 2.6-6 6.2-7V4c0-.4.3-.8.8-.8z" fill="#3f8f3a"/><rect x="1.5" y="14" width="17" height="4" rx="1" fill="#3f8f3a"/></svg>';
    if(!map.getPane('sharkFeat')){ var fpn=map.createPane('sharkFeat'); fpn.style.zIndex=390; fpn.style.pointerEvents='none'; }
    var fRend=L.canvas({pane:'sharkFeat',padding:.4}), fGroup=L.layerGroup(), fLbl=L.layerGroup(), fShown=false;
    var ORD={road:0,sidewalk:1,asphalt:2,median:3}; var feats=(p.features||[]).slice().sort(function(a,b){ return (a.t in ORD?ORD[a.t]:9)-(b.t in ORD?ORD[b.t]:9); }).map(function(f){
      var g=f.g||[], ll=[]; for(var i=0;i+1<g.length;i+=2) ll.push([Number(g[i]),Number(g[i+1])]);
      if(ll.length<3) return null;
      var k=(GT?FKG:FK)[f.t]||FK.public;
      var poly=L.polygon(ll,{renderer:fRend,pane:'sharkFeat',color:k.l,weight:(f.t in ORD||f.t==='walk')?0:(GT?1.2:(k.w||1)),fillColor:k.f,fillOpacity:1,interactive:false});
      fGroup.addLayer(poly);
      return {f:f,k:k,c:centroid(ll)};
    }).filter(Boolean);
    /* صور الحدائق والمساجد: رسمة بمقاس المضلع واتجاهه */
    var imgG=L.layerGroup();
    feats.forEach(function(x,idx){
      if(GT||['garden','mosque','school','health'].indexOf(x.f.t)<0) return;
      var g=x.f.g, ll=[]; for(var i=0;i+1<g.length;i+=2) ll.push([Number(g[i]),Number(g[i+1])]);
      var r=obb(ll); if(!r||r.w<4||r.h<4) return;
      var svg=x.f.t==='garden'?gardenSVG(r.w,r.h,idx+1):x.f.t==='mosque'?mosqueSVG(r.w,r.h,x.f.n==='جامع'):x.f.t==='school'?schoolSVG(r.w,r.h,/بنات/.test(x.f.n||''),idx+1):healthSVG(r.w,r.h);
      imgG.addLayer(RotatedImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),{tl:r.tl,tr:r.tr,bl:r.bl},{pane:'sharkFeatImg',zIndex:392,opacity:1}));
    });
    (p.lines||[]).forEach(function(ln){
      var g=ln.g||[], ll2=[]; for(var i=0;i+1<g.length;i+=2) ll2.push([Number(g[i]),Number(g[i+1])]);
      if(ll2.length<2) return;
      fGroup.addLayer(L.polyline(ll2,{renderer:fRend,pane:'sharkFeat',interactive:false,color:ln.t==='lane'?'#ffffff':ln.t==='turn'?'#f2cf5b':'#e9e4d4',weight:ln.t==='lane'?1.6:1.4,opacity:ln.t==='edge'?.7:.9,dashArray:ln.t==='lane'?'14 12':ln.t==='turn'?'6 6':null}));
    });
    var streets=p.streets||[];
    /* أشجار الشوارع والحدائق (دوائر بنصف قطر بالمتر فتكبر مع التقريب) */
    var treeG=L.layerGroup();
    function addTrees(arr,r,fill,line){ arr=arr||[]; for(var i=0;i+1<arr.length;i+=2) treeG.addLayer(L.circle([arr[i],arr[i+1]],{renderer:fRend,pane:'sharkFeat',radius:r,color:line,weight:1,fillColor:fill,fillOpacity:1,interactive:false})); }
    var blocks=p.blocks||[];
    if(!document.getElementById('shark-feat-css')){ var fcs=document.createElement('style'); fcs.id='shark-feat-css';
      fcs.textContent='.blk-lbl.g div{background:#16453a!important;border:2px solid #fff!important;font-family:Arial,Cairo,sans-serif!important}'
        +'.gfeat div{transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;color:#20332c;font-family:Cairo,Tahoma,sans-serif;font-weight:800;white-space:nowrap;pointer-events:none;line-height:1.15}'
        +'.gfeat svg{display:block}'
        +'.plot-lbl.g-av span,.plot-lbl.g-com span{color:#24372f;text-shadow:none}.plot-lbl.g-com span{color:#fff}.plot-lbl.g-sd span{color:rgba(255,255,255,.75);text-shadow:none}'
        +'.blk-lbl div{transform:translate(-50%,-50%);border-radius:50%;background:#a08b74;color:#fff;font-family:Cairo,Tahoma,sans-serif;font-weight:900;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.35);border:1.5px solid rgba(255,255,255,.85);pointer-events:none;line-height:1}'
        +'.feat-lbl div{transform:translate(-50%,-50%);color:#1e1e1e;font:800 var(--fs,10px)/1.25 Cairo,Tahoma,sans-serif;text-align:center;white-space:nowrap;pointer-events:none;direction:rtl}'
        +'.feat-lbl.lt div{color:#fff}'
        +'.street-lbl span{display:block;color:#fff;font:800 10px Cairo,Tahoma,sans-serif;white-space:nowrap;text-shadow:0 0 3px #000,0 0 2px #000;pointer-events:none;direction:rtl}';
      document.head.appendChild(fcs); }
    function updF(){
      var z=map.getZoom(), want=(feats.length||streets.length)&&z>=(opts.featMinZoom||(opts.minZoom||13));
      if(want&&!fShown){ fGroup.addTo(map); fLbl.addTo(map); fShown=true; }
      else if(!want&&fShown){ map.removeLayer(fGroup); map.removeLayer(fLbl); map.removeLayer(imgG); fShown=false; }
      if(fShown&&z>=14.5){ if(!map.hasLayer(imgG)) imgG.addTo(map); } else if(map.hasLayer(imgG)) map.removeLayer(imgG);
      fLbl.clearLayers(); if(!fShown) return;
      var b=map.getBounds().pad(.1);
      var fs=z>=18.5?14:z>=17.5?12:z>=16.5?10.5:9;
      if(GT&&z>=15.5) feats.forEach(function(x){
        var lb={mosque:x.f.n==='جامع'?'جامع':'مسجد',school:'مرفق تعليمي',health:'مركز صحي',public:'مرفق عام',garden:'حديقة',flood:'تجميع سيول',lake:'تجميع سيول'}[x.f.t];
        if(!lb||!b.contains(x.c)) return; var isz=z>=18?26:z>=17?20:15;
        fLbl.addLayer(L.marker(x.c,{interactive:false,keyboard:false,icon:L.divIcon({className:'gfeat',iconSize:null,
          html:'<div style="font-size:'+Math.round(isz*.5)+'px">'+(GICON[x.f.t]||GICON.public).replace(/SZ/g,isz)+'<b>'+lb+'</b></div>'})}));
      });
      if(!GT&&z>=15.5) feats.forEach(function(x){
        var txt=featText(x.f);
        if(!txt||(x.f.t==='parking'&&z<18.5)||(['mosque','school','health'].indexOf(x.f.t)>=0&&z<16.5)||!b.contains(x.c)) return;
        var light=false;
        fLbl.addLayer(L.marker(x.c,{interactive:false,keyboard:false,icon:L.divIcon({className:'feat-lbl'+(light?' lt':''),iconSize:null,
          html:'<div style="--fs:'+fs+'px'+(['mosque','school','health'].indexOf(x.f.t)>=0?';transform:translate(-50%,'+(x.f.t==='mosque'?'45%':x.f.t==='health'?'110%':'-50%')+');background:rgba(255,255,255,.92);color:#3b2a16;padding:1px 8px;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,.25)':'')+'">'+(['mosque','school','health'].indexOf(x.f.t)>=0?txt.replace('<br>',' '):txt)+'</div>'})}));
      });
      if(z>=15.5&&blocks.length){
        var bs=z>=18?34:z>=17?28:z>=16?22:18, AR='٠١٢٣٤٥٦٧٨٩';
        blocks.forEach(function(bk){
          if(!bk.p||!b.contains(bk.p)) return;
          var t=GT?String(bk.n):String(bk.n).replace(/[0-9]/g,function(d){return AR[d];});
          fLbl.addLayer(L.marker(bk.p,{interactive:false,keyboard:false,zIndexOffset:-100,icon:L.divIcon({className:'blk-lbl'+(GT?' g':''),iconSize:null,html:'<div style="width:'+bs+'px;height:'+bs+'px;font-size:'+Math.round(bs*.5)+'px">'+t+'</div>'})}));
        });
      }
      if(z>=17) streets.forEach(function(st){
        if(!st.p||!b.contains(st.p)) return;
        var r=((Number(st.r)||0)%360+360)%360; if(r>90&&r<270) r-=180;
        fLbl.addLayer(L.marker(st.p,{interactive:false,keyboard:false,icon:L.divIcon({className:'street-lbl',iconSize:null,html:'<span style="transform:translate(-50%,-50%) rotate('+(-r)+'deg)">'+esc(st.s)+'</span>'})}));
      });
    }
    map.on('zoomend moveend',updF); updF();

    /* حدود الأرض: خط ذهبي متقطع + أطوال الأضلاع الرئيسية */
    var bGroup=L.featureGroup(), bLbl=L.layerGroup(), bShown=false, rings=boundaryRings(p);
    rings.forEach(function(r,i){
      var poly=L.polygon(r,{color:'#b8922a',weight:3,dashArray:'10 7',fillColor:'#c8a96e',fillOpacity:hasPlots(p)?.04:.14,interactive:!!opts.onBoundary});
      if(opts.onBoundary) poly.on('click',function(e){ L.DomEvent.stopPropagation(e); opts.onBoundary(i); });
      bGroup.addLayer(poly);
    });
    function updB(){
      var want=rings.length&&map.getZoom()>=(opts.boundaryMinZoom||11);
      if(want&&!bShown){ bGroup.addTo(map); bLbl.addTo(map); if(bGroup.bringToBack) bGroup.bringToBack(); bShown=true; }
      else if(!want&&bShown){ map.removeLayer(bGroup); map.removeLayer(bLbl); bShown=false; }
      bLbl.clearLayers();
      if(!bShown||map.getZoom()<(opts.boundaryLabelZoom||15)) return;
      rings.forEach(function(r,i){
        var d=boundaryDims(p,i); if(!d) return;
        d.edges.forEach(function(e){ if(e.len<d.per*.05) return;
          var m=[(e.ll[0][0]+e.ll[1][0])/2,(e.ll[0][1]+e.ll[1][1])/2];
          bLbl.addLayer(L.marker(m,{interactive:false,keyboard:false,icon:L.divIcon({className:'plot-dim bnd',iconSize:null,html:'<span>'+fmtLen(e.len)+'م</span>'})}));
        });
      });
    }
    map.on('zoomend moveend',updB); updB();
    map.on('zoomend moveend',vis); vis();

    return {
      boundary:bGroup, rings:rings,
      group:group, byId:byId, overlay:overlay, count:Object.keys(byId).length,
      bounds:function(){ return bounds(p); },
      center:function(id){ return centers[id]; },
      setFilter:function(fn){ _dim=fn; Object.keys(byId).forEach(restyle); },
      setColorBy:function(m){ _mode=m==='use'?'use':'status'; Object.keys(byId).forEach(restyle); },
      colorBy:function(){ return _mode; },
      select:function(id){ var old=_sel; _sel=id||null; if(old) restyle(old); if(_sel) restyle(_sel); updDims(); },
      remove:function(){ map.off('zoomend moveend',updF); if(fShown){ map.removeLayer(fGroup); map.removeLayer(fLbl); } if(map.hasLayer(imgG)) map.removeLayer(imgG); map.off('zoomend moveend',updB); if(bShown){ map.removeLayer(bGroup); map.removeLayer(bLbl); } map.off('zoomend moveend',vis); if(overlay) map.removeLayer(overlay); map.removeLayer(group); map.removeLayer(labels); map.removeLayer(dimL); }
    };
  }

  /* طبقات الخريطة الأساسية — مصادر لا تحتاج مفتاح API */
  function baseLayers(){
    if(!document.getElementById('shark-tiles-css')){
      var st=document.createElement('style'); st.id='shark-tiles-css';
      st.textContent='.tiles-soft{filter:saturate(.45) brightness(1.04) contrast(.94)}';
      document.head.appendChild(st);
    }
    return {
      light:L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:20,maxNativeZoom:19,className:'tiles-soft',attribution:'© OpenStreetMap'}),
      sat:L.layerGroup([
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19,attribution:'© Esri'}),
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:20,maxNativeZoom:19})
      ])
    };
  }

  window.SharkPlotMap={MIX_AV:MIX_AV,COM_AV:COM_AV,USE:USE,useOf:useOf,boundaryRings:boundaryRings,boundaryDims:boundaryDims,hasPlots:hasPlots,ringDims:ringDims,utm:utm,mPerDeg:mPerDeg,dims:dims,croquisSVG:croquisSVG,dimsTable:dimsTable,fmtLen:fmtLen,COLORS:COL,status:st,corners:corners,imgToLatLng:imgToLatLng,unitShape:unitShape,centroid:centroid,
    hasGeo:hasGeo,bounds:bounds,RotatedImage:RotatedImage,render:render,baseLayers:baseLayers};
})();
