/* ══════════════════════════════════════════════
   SharkShare — مشاركة العروض بملف PDF موحّد من كل الصفحات
   التصميم المعتمد: الترويسة والتذييل (assets/offer-frame.jpg) وصفحة التواصل الأخيرة
   (assets/offer-contact.jpg) ثابتة، ويتغير فقط العنوان والتفاصيل والصور ورقم الإعلان.
   • SharkShare.open()  نافذة المشاركة: اختيار العرض ← رسالة واتساب ← ملف PDF
   • SharkShare.pdf()   يولّد الملف فقط
   ══════════════════════════════════════════════ */
(function(){
  var LIBS={
    jspdf:'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    html2canvas:'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
  };
  var FONT_CSS='https://fonts.googleapis.com/css2?family=Changa:wght@400;500;600&family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap';
  var FONT="'IBM Plex Sans Arabic',Tahoma,Arial,sans-serif";
  var SITE='https://sharekre.sa/', CONTACT_WA='https://wa.me/966555001821';
  /* رقم رخصة وافي: ثابت في صفحة التواصل من كل ملف. فارغ = لا يظهر */
  var WAFI_LICENSE='';
  var PAGE_W=824, PAGE_H=1166; /* نصف مقاس التصميم الأصلي (A4) */
  var TYPES={warehouses:'مستودع',lands:'أرض',land:'أرض',villas:'فيلا',villa:'فيلا',apartments:'شقة',apartment:'شقة',commercial:'تجاري',residential:'سكني',office:'مكتب',farm:'مزرعة',agricultural:'زراعي',rest:'استراحة',chalets:'شاليه'};

  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
  function withTimeout(p,ms){ return Promise.race([p,new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('timeout')); },ms); })]); }
  function num(v){ var n=Number(String(v==null?'':v).replace(/,/g,'')); return n?n.toLocaleString('en-US'):''; }
  function pageBase(){ return location.origin+location.pathname.replace(/[^\/]*$/,''); }
  function offerUrl(o){ return pageBase()+'landing.html?id='+encodeURIComponent(o.id||''); }
  function offerTitle(o){ return o.ar||o.name||o.title||'عرض عقاري'; }
  function offerLoc(o){ return [o.city,o.district].filter(Boolean).join('، '); }
  function offerPrice(o){ return o.price?(num(o.price)?num(o.price)+' ر.س':String(o.price)):''; }
  function offerArea(o){ return o.area?(num(o.area)||o.area)+' م²':''; }

  /* ── تحميل المكتبات عند الحاجة فقط ── */
  var _loading={};
  function lib(name){
    if(window[name]) return Promise.resolve();
    if(!_loading[name]) _loading[name]=new Promise(function(res,rej){
      var s=document.createElement('script'); s.src=LIBS[name]; s.onload=res;
      s.onerror=function(){ delete _loading[name]; s.remove(); rej(new Error('lib '+name)); };
      document.head.appendChild(s);
    });
    return _loading[name];
  }
  var _font=null;
  function fonts(){
    if(!_font) _font=new Promise(function(res){
      var l=document.createElement('link'); l.rel='stylesheet'; l.href=FONT_CSS; l.onload=l.onerror=res; document.head.appendChild(l);
    });
    return withTimeout(_font.then(function(){
      return Promise.all(['400','500','600'].map(function(w){ return document.fonts.load(w+" 16px Changa",'شارك 0123'); }));
    }),6000).catch(function(){});
  }

  /* صورة جاهزة بمقاس مكانها. fit='cover' تقص الزائد، و'contain' تُظهر الصورة كاملة على أبيض */
  function image(src,w,h,fit){
    if(!src) return Promise.resolve(null);
    return withTimeout(new Promise(function(res){
      var img=new Image(); img.crossOrigin='anonymous';
      img.onload=function(){
        try{
          var c=document.createElement('canvas'); c.width=w*2; c.height=h*2;
          var x=c.getContext('2d'), iw=img.naturalWidth, ih=img.naturalHeight;
          var k=Math[fit==='contain'?'min':'max'](c.width/iw,c.height/ih);
          x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.imageSmoothingQuality='high';
          x.drawImage(img,(c.width-iw*k)/2,(c.height-ih*k)/2,iw*k,ih*k);
          res(c.toDataURL('image/jpeg',0.92));
        }catch(e){ res(null); }
      };
      img.onerror=function(){ res(null); };
      img.src=src;
    }),12000).catch(function(){ return null; });
  }

  /* ══════════ تصميم ملف العرض ══════════
     القياسات مأخوذة من ملف التصميم. كل النصوص تمر على esc.
     data-link: يصير رابطاً داخل الـ PDF. data-fit: يصغّر الخط حتى يتسع للنص.
     لا تستخدم letter-spacing مع العربي: يفكّك الحروف داخل الملف. */
  var NAVY='#082336';
  function box(x,y,w,h,css,html,attr){ return '<div '+(attr||'')+' style="position:absolute;left:'+x+'px;top:'+y+'px;width:'+w+'px;height:'+h+'px;'+css+'">'+(html||'')+'</div>'; }
  function line(x,y,w,size,css,text){ return box(x,y,w,Math.round(size*1.8),'font-size:'+size+'px;line-height:'+Math.round(size*1.8)+'px;white-space:nowrap;'+css,text,'data-fit'); }
  function tab(y,label,no){
    return box(577,y,201,43,'background:'+NAVY+';border-bottom-left-radius:30px')
      +(no?line(665,y-2,98,23,'color:#fff',label)+line(590,y-2,60,25,'color:#fff;text-align:center;direction:ltr',esc(no)):line(600,y-2,163,23,'color:#fff',label));
  }
  function cards(y,list){
    return list.slice(0,3).map(function(c,i){
      var x=[549,298,46][i];
      return box(x,y,226,111,'background:#e4e1da;border-radius:8px')+line(x+8,y-2,210,20,'color:#5d6068',c[0])+line(x+8,y+42,210,c[2]||24,'color:'+NAVY+';font-weight:500',c[1]);
    }).join('');
  }
  function areaHtml(v){
    var p=(num(v)||String(v)).split('.');
    return '<span style="font-size:27px;font-weight:600">'+esc(p[0])+'</span>'+(p[1]?'<span style="font-size:18px;font-weight:400">.'+esc(p[1])+'</span>':'')+' م²';
  }
  function plotSection(y,p,type){ return tab(y,'قطعة رقم',p.no)+cards(y+54,[p.facade&&['واجهة العقار',esc(p.facade),18],p.area&&['المساحة',areaHtml(p.area)],['نوع العقار',type]].filter(Boolean)); }
  function sheet(d,html){
    return '<div class="sks-page" style="position:relative;width:'+PAGE_W+'px;height:'+PAGE_H+'px;overflow:hidden;background:#fff;direction:rtl;text-align:right;font-family:Changa,'+FONT+';font-weight:400;color:'+NAVY+'">'
      +'<img src="'+d.frame+'" style="position:absolute;left:0;top:0;width:'+PAGE_W+'px;height:'+PAGE_H+'px">'
      +line(60,134,677,27,'font-weight:500','<span style="background:#fff;padding-left:10px">'+esc(d.title)+'</span>')
      +html
      +box(36,1064,250,76,'','','data-link="'+SITE+'"')+box(600,1086,180,36,'','','data-link="'+esc(d.mapsUrl)+'"')
    +'</div>';
  }
  function photo(x,y,w,h,src,css){ return src?box(x,y,w,h,'overflow:hidden;'+(css||''),'<img src="'+src+'" style="display:block;width:'+w+'px;height:'+h+'px">'):''; }

  function pages(d){
    var type=esc(d.type), first=d.plots[0], second=d.plots[1], out=[];
    var html=d.cover?photo(44,192,734,473,d.cover,'border-bottom-left-radius:94px')
      :box(44,192,734,473,'background:#e4e1da;border-bottom-left-radius:94px','<img src="assets/Logos/shark-mark-black.png" style="position:absolute;left:302px;top:162px;width:130px;height:148px;opacity:.35">');
    if(d.plan) html+=line(67,321,276,20,'height:37px;line-height:35px;background:#052c40;color:#fff;text-align:center','روكي المخطط')+photo(66,361,277,237,d.plan,'background:#fff;border-bottom-left-radius:56px');
    if(second){
      /* قطعتان: كما في التصميم، والسعر ورقم الإعلان بجانب العنوان الأول */
      html+=line(46,678,515,17,'',[d.price&&'السعر: '+esc(d.price), d.rega&&'رقم الإعلان: '+esc(d.rega)].filter(Boolean).join('&nbsp;&nbsp;&nbsp;&nbsp;'))
        +plotSection(678,first,type)+plotSection(869,second,type);
    }else{
      var facade=(first&&first.facade)||d.facade, area=(first&&first.area)||d.area, loc=d.loc&&['الموقع',esc(d.loc),18];
      html+=tab(678,first?'قطعة رقم':'تفاصيل العقار',first&&first.no)
        +cards(732,[facade?['واجهة العقار',esc(facade),18]:loc, area&&['المساحة',areaHtml(area)], ['نوع العقار',type]].filter(Boolean))
        +tab(869,'تفاصيل العرض')
        +cards(923,[['السعر',esc(d.price||'عند التواصل')], d.rega&&['رقم الإعلان',esc(d.rega)], facade&&loc].filter(Boolean));
    }
    out.push(sheet(d,html));
    for(var i=2;i<d.plots.length;i+=4) out.push(sheet(d,d.plots.slice(i,i+4).map(function(p,j){ return plotSection(192+j*191,p,type); }).join('')));

    var text='', y=192, lines=d.desc.split('\n').length+d.desc.length/95;
    if(d.features.length) text+='<div style="font-size:19px;font-weight:500">المميزات</div><div style="display:flex;flex-wrap:wrap;margin:4px 0 14px">'+d.features.map(function(f){ return '<div style="position:relative;width:50%;box-sizing:border-box;padding:0 16px 0 10px;font-size:16px;line-height:30px"><span style="position:absolute;right:0;top:12px;width:7px;height:7px;background:'+NAVY+'"></span>'+esc(f)+'</div>'; }).join('')+'</div>';
    if(d.desc) text+='<div style="font-size:19px;font-weight:500">الوصف</div><div style="font-size:16px;line-height:28px;white-space:pre-line">'+esc(d.desc)+'</div>';
    var textH=(d.features.length?52+Math.ceil(d.features.length/2)*32:0)+(d.desc?34+Math.ceil(lines)*28:0), rows=Math.ceil(d.gallery.length/2);
    if(text&&rows&&textH+rows*250>850){ out.push(sheet(d,box(46,y,730,850,'overflow:hidden',text))); text=''; textH=0; }
    if(text||rows) out.push(sheet(d,(text?box(46,y,730,rows?textH:850,'overflow:hidden',text):'')
      +d.gallery.map(function(g,n){ return photo(n%2?46:417,y+(textH?textH+20:0)+Math.floor(n/2)*246,359,232,g,'border-bottom-left-radius:30px'); }).join('')));
    return out;
  }

  /* سطر لكل قطعة: رقم القطعة / المساحة / الواجهة */
  function parsePlots(t){
    return String(t||'').split('\n').map(function(l){ var p=l.split('/').map(function(x){ return x.trim(); }); return {no:p[0],area:p[1]||'',facade:p.slice(2).join(' / ')}; }).filter(function(p){ return p.no; });
  }

  /* النسخة المحفوظة على الجهاز لا تحتوي الصور، فنقرأ العرض كاملاً عند نقصها */
  async function complete(o){
    if(o.coverImg||o.img||!o.id||!window.SharkClients) return o;
    try{
      var db=await withTimeout(SharkClients.getDb(),5000);
      var doc=await withTimeout(db.collection('offers').doc(o.id).get(),5000);
      return doc.exists?Object.assign({},o,doc.data(),{id:o.id}):o;
    }catch(e){ return o; }
  }

  async function pdf(offer){
    await Promise.all([lib('jspdf'),lib('html2canvas'),fonts()]);
    var o=await complete(offer), base=pageBase()+'assets/';
    var gallery=(Array.isArray(o.gallery)?o.gallery:String(o.gallery||'').split('\n')).filter(Boolean).slice(0,6);
    var pics=await Promise.all([image(base+'offer-frame.jpg',PAGE_W,PAGE_H),image(base+'offer-contact.jpg',PAGE_W,PAGE_H),image(o.coverImg||o.img||gallery.shift(),734,473),image(o.planImg,277,237,'contain')]
      .concat(gallery.map(function(g){ return image(g,359,232); })));
    if(!pics[0]||!pics[1]) throw new Error('design assets');
    var lat=o.lat||o.latitude, lng=o.lng||o.lon||o.longitude, loc=offerLoc(o);
    var html=pages({
      frame:pics[0], cover:pics[2], plan:pics[3], gallery:pics.slice(4).filter(Boolean),
      title:offerTitle(o), type:TYPES[o.type]||o.type||'عقار', loc:loc, price:offerPrice(o), area:o.area, facade:o.facade||'', plots:parsePlots(o.plots),
      rega:String(o.regaNo||o.rega||''), desc:clip(String(o.desc||o.description||'').trim()), features:Array.isArray(o.features)?o.features.filter(Boolean).slice(0,12):[],
      mapsUrl:lat&&lng?'https://www.google.com/maps?q='+lat+','+lng:(loc?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(loc):offerUrl(o))
    });
    html.push('<div class="sks-page" style="position:relative;width:'+PAGE_W+'px;height:'+PAGE_H+'px;overflow:hidden;direction:rtl;font-family:Changa,'+FONT+'"><img src="'+pics[1]+'" style="display:block;width:'+PAGE_W+'px;height:'+PAGE_H+'px">'
      +(WAFI_LICENSE?line(180,376,468,19,'text-align:center;font-weight:500;color:'+NAVY,'<span style="background:#fff;padding:0 10px">رقم رخصة وافي: '+esc(WAFI_LICENSE)+'</span>'):'')
      +box(179,879,470,124,'','','data-link="'+CONTACT_WA+'"')+box(179,1036,470,102,'','','data-link="'+CONTACT_WA+'"')+'</div>');

    var wrap=document.createElement('div');
    /* خارج الشاشة يعلّق الرسم على الجوال، لذلك يُرسم أعلى الصفحة بشفافية */
    wrap.style.cssText='position:fixed;top:0;left:0;width:'+PAGE_W+'px;height:'+PAGE_H+'px;overflow:hidden;opacity:0.001;pointer-events:none;z-index:2147483647';
    document.body.appendChild(wrap);
    try{
      var doc=new jspdf.jsPDF({orientation:'portrait',unit:'mm',format:'a4'}), k=210/PAGE_W, preview='';
      for(var i=0;i<html.length;i++){
        wrap.innerHTML=html[i];
        var page=wrap.firstChild, at=page.getBoundingClientRect();
        await Promise.all([].map.call(wrap.querySelectorAll('img'),function(m){ return m.decode?m.decode().catch(function(){}):null; }));
        wrap.querySelectorAll('[data-fit]').forEach(function(el){ var f=parseFloat(el.style.fontSize); while(el.scrollWidth>el.clientWidth&&f>9) el.style.fontSize=(f-=0.5)+'px'; });
        var canvas=await withTimeout(html2canvas(page,{scale:2,backgroundColor:'#ffffff',logging:false,width:PAGE_W,height:PAGE_H,windowWidth:1200}),30000);
        var img=canvas.toDataURL('image/jpeg',0.9);
        if(i) doc.addPage(); else preview=img;
        doc.addImage(img,'JPEG',0,0,210,297,undefined,'FAST');
        wrap.querySelectorAll('[data-link]').forEach(function(el){
          var r=el.getBoundingClientRect();
          doc.link((r.left-at.left)*k,(r.top-at.top)*k,r.width*k,r.height*k,{url:el.getAttribute('data-link')});
        });
      }
      var name='عرض-'+(offerTitle(o).replace(/[^\u0621-\u064A\u0660-\u0669a-zA-Z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'شارك')+'.pdf';
      return {file:new File([doc.output('blob')],name,{type:'application/pdf'}),preview:preview,title:offerTitle(o)};
    }finally{ wrap.remove(); }
  }
  /* الوصف الطويل يُختصر حتى لا يُقص وسط الصفحة */
  function clip(t){ var c=t.split('\n').slice(0,16).join('\n').slice(0,1100); return c.length<t.length?c.trim()+'…':c; }

  function download(file){
    var a=document.createElement('a'), u=URL.createObjectURL(file);
    a.href=u; a.download=file.name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(u); },60000);
  }
  /* قائمة المشاركة تُستخدم على الجوال فقط: على الكمبيوتر غالباً لا يظهر فيها واتساب */
  function canShareFile(file){
    return /android|iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/macintosh/i.test(navigator.userAgent))
      ? !!(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})) : false;
  }
  async function shareFile(r){
    if(!canShareFile(r.file)){ download(r.file); return; }
    try{ await navigator.share({title:r.title,files:[r.file]}); }
    catch(e){ if(e.name!=='AbortError') download(r.file); }
  }

  /* 05xxxxxxxx ← 9665xxxxxxxx كما يطلبها واتساب */
  function waPhone(p){
    p=SharkClients.normPhone(p);
    if(!SharkClients.isValidPhone(p)) return '';
    return p.replace(/\D/g,'').replace(/^00/,'').replace(/^0/,'966');
  }
  /* opts.signature: توقيع الموظف المرسل، opts.linkParams: يضاف لرابط العرض لتعود ردود العميل للموظف */
  function message(client,o,agentPhone,opts){
    opts=opts||{};
    var name=client&&client.name&&client.name!=='بدون اسم'?' '+client.name:'';
    var agent=agentPhone&&!opts.signature?waPhone(agentPhone):'';
    return ['السلام عليكم'+name+'،\n','نشارك معك هذا العرض من شارك العقارية:',offerTitle(o),
      offerLoc(o)&&'الموقع: '+offerLoc(o), offerPrice(o)&&'السعر: '+offerPrice(o), offerArea(o)&&'المساحة: '+offerArea(o),
      '\nتفاصيل العرض: '+offerUrl(o)+(opts.linkParams||''), agent&&'للتواصل المباشر: https://wa.me/'+agent, opts.signature&&'\n'+opts.signature]
      .filter(Boolean).join('\n');
  }

  /* ══════════ نافذة المشاركة ══════════ */
  var CSS='.sks-bg{position:fixed;inset:0;z-index:100000;background:rgba(20,18,15,.55);display:flex;align-items:center;justify-content:center;padding:16px;direction:rtl;font-family:'+FONT+';line-height:1.6}'
    +'.sks,.sks *{box-sizing:border-box;font-family:inherit}.sks{background:#fff;color:#1f1d1a;border-radius:14px;width:100%;max-width:460px;max-height:calc(100dvh - 32px);overflow-y:auto;padding:20px;text-align:right}'
    +'.sks-top{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}.sks-top h3{margin:0;font-size:17px;font-weight:700;color:#1f1d1a}.sks-to{font-size:13px;color:#6b665f}'
    +'.sks-x{width:44px;height:44px;margin:-8px -8px -8px 0;border:0;background:none;font-size:24px;line-height:1;color:#6b665f;cursor:pointer}'
    +'.sks-l{display:block;font-size:12px;font-weight:600;color:#6b665f;margin:0 0 6px}'
    +'.sks-in{width:100%;padding:11px 12px;border:1px solid #d9d4c9;border-radius:8px;font-size:16px;background:#fff;color:#1f1d1a;margin:0 0 10px}'
    +'.sks-list{max-height:46vh;overflow-y:auto;border:1px solid #e7e4dd;border-radius:8px}'
    +'.sks-o{display:flex;align-items:center;gap:10px;width:100%;padding:10px;border:0;border-bottom:1px solid #eeebe4;background:#fff;color:#1f1d1a;text-align:right;cursor:pointer}.sks-o:last-child{border-bottom:0}.sks-o:hover{background:#faf7f0}'
    +'.sks-th{flex:none;width:46px;height:46px;border-radius:6px;background:#f0ece4 center/cover;font-size:11px;color:#6b665f;display:flex;align-items:center;justify-content:center}'
    +'.sks-n{display:block;font-size:14px;font-weight:600}.sks-m{display:block;font-size:12px;color:#6b665f}'
    +'.sks-sel{display:flex;align-items:center;gap:10px;margin-bottom:12px}.sks-sel>div{flex:1;min-width:0}.sks-link{border:0;background:none;color:#7d6430;font-size:13px;font-weight:600;text-decoration:underline;cursor:pointer;padding:10px 4px}'
    +'.sks-pv{height:210px;overflow:hidden;border:1px solid #e7e4dd;border-radius:8px;background:#f6f4ef;display:flex;align-items:center;justify-content:center;text-align:center;font-size:13px;color:#6b665f;margin-bottom:12px;padding:8px}.sks-pv img{height:100%;display:block}'
    +'.sks-b{display:block;width:100%;min-height:46px;padding:10px;border-radius:8px;border:1px solid transparent;font-size:15px;font-weight:700;cursor:pointer;margin-top:8px}.sks-b:disabled{opacity:.5;cursor:default}'
    +'.sks-pdf{background:#1f1d1a;color:#fff}.sks-wa{background:#fff;color:#14713a;border-color:#14713a}'
    +'.sks-h{font-size:12px;color:#6b665f;margin:10px 0 0}.sks-e{font-size:13px;color:#b3261e;margin:0 0 8px}'
    +'.sks button:focus-visible,.sks-in:focus-visible{outline:2px solid #7d6430;outline-offset:1px}';

  /**
   * open({ offers:[..] أو دالة ترجعها, client:{name,phone}, offerId, agentPhone })
   * بدون client يظهر حقل رقم الجوال.
   */
  function open(opts){
    if(!document.getElementById('sks-css')){ var s=document.createElement('style'); s.id='sks-css'; s.textContent=CSS; document.head.appendChild(s); }
    fonts();
    var client=opts.client||null, offers=[], chosen=null, result=null, job=0;
    var back=document.activeElement, bg=document.createElement('div'); bg.className='sks-bg';
    bg.innerHTML='<div class="sks" role="dialog" aria-modal="true" aria-label="مشاركة عرض"><div class="sks-top"><div><h3>مشاركة عرض</h3>'
      +(client?'<div class="sks-to">إلى '+(client.name&&client.name!=='بدون اسم'?esc(client.name)+' · ':'')+'<span dir="ltr">'+esc(client.phone||'')+'</span></div>':'')
      +'</div><button type="button" class="sks-x" aria-label="إغلاق">×</button></div>'
      +(client?'':'<label class="sks-l" for="sks-phone">رقم جوال العميل (اختياري)</label><input class="sks-in" id="sks-phone" type="tel" inputmode="tel" dir="ltr" placeholder="05xxxxxxxx">')
      +'<div class="sks-body"></div></div>';
    document.body.appendChild(bg);
    var body=bg.querySelector('.sks-body');
    function close(){ job++; document.removeEventListener('keydown',onKey); bg.remove(); if(back&&back.focus) back.focus(); }
    function onKey(e){ if(e.key==='Escape') close(); }
    document.addEventListener('keydown',onKey);
    bg.addEventListener('click',function(e){ if(e.target===bg||e.target.closest('.sks-x')) close(); });

    /* رقم العميل لواتساب. '' = لم يُدخل رقم، null = رقم غير صحيح */
    function target(){
      var raw=client?client.phone:bg.querySelector('#sks-phone').value.trim(), err=body.querySelector('.sks-e');
      err.textContent='';
      if(!raw) return '';
      var p=waPhone(raw);
      if(!p){ err.textContent='رقم الجوال غير صحيح — مثال: 0512345678'; return null; }
      return p;
    }
    function thumb(o){ var c=o.coverImg||o.img; return '<span class="sks-th"'+(c?' style="background-image:url(&quot;'+esc(c)+'&quot;)"':'')+'>'+(c?'':esc(TYPES[o.type]||'عقار'))+'</span>'; }
    function meta(o){ return esc([offerLoc(o),offerPrice(o),o.published===false?'غير منشور':''].filter(Boolean).join(' · ')); }

    function pick(){
      job++; chosen=result=null;
      body.innerHTML='<label class="sks-l" for="sks-q">اختر العرض</label><input class="sks-in" id="sks-q" type="search" placeholder="ابحث باسم العرض أو المدينة"><div class="sks-list"></div>';
      var q=body.querySelector('#sks-q'), list=body.querySelector('.sks-list');
      function draw(){
        var t=q.value.trim().toLowerCase();
        var rows=offers.filter(function(o){ return !t||[offerTitle(o),o.city,o.district,TYPES[o.type]].join(' ').toLowerCase().indexOf(t)>-1; });
        list.innerHTML=rows.map(function(o){ return '<button type="button" class="sks-o" data-id="'+esc(o.id)+'">'+thumb(o)+'<span><span class="sks-n">'+esc(offerTitle(o))+'</span><span class="sks-m">'+meta(o)+'</span></span></button>'; }).join('')
          ||'<div style="padding:24px;text-align:center;font-size:13px;color:#6b665f">'+(offers.length?'لا يوجد عرض بهذا الاسم':'لا توجد عروض متاحة. تأكد من الإنترنت ثم أعد فتح النافذة.')+'</div>';
      }
      q.addEventListener('input',draw);
      list.addEventListener('click',function(e){ var b=e.target.closest('.sks-o'); if(b) choose(offers.find(function(o){ return String(o.id)===b.dataset.id; })); });
      draw();
    }

    function choose(o){
      chosen=o; result=null;
      body.innerHTML='<div class="sks-sel">'+thumb(o)+'<div><span class="sks-n">'+esc(offerTitle(o))+'</span><span class="sks-m">'+meta(o)+'</span></div><button type="button" class="sks-link">تغيير العرض</button></div>'
        +'<div class="sks-pv" aria-live="polite"></div><p class="sks-e" role="alert"></p>'
        +'<button type="button" class="sks-b sks-pdf" disabled>إرسال ملف PDF</button><button type="button" class="sks-b sks-wa">إرسال رسالة واتساب برابط العرض</button><p class="sks-h"></p>';
      body.querySelector('.sks-link').onclick=pick;
      body.querySelector('.sks-wa').onclick=function(){
        var p=target(); if(p===null) return;
        window.open('https://wa.me/'+p+'?text='+encodeURIComponent(message(client,chosen,opts.agentPhone,opts)),'_blank');
      };
      body.querySelector('.sks-pdf').onclick=function(){
        if(!result){ make(); return; }
        if(canShareFile(result.file)){ shareFile(result); return; }
        var p=target(); if(p===null) return;
        download(result.file);
        if(p) window.open('https://wa.me/'+p,'_blank');
      };
      make();
    }

    /* يُجهَّز الملف قبل الضغط، لأن المتصفح يرفض المشاركة إذا تأخرت عن ضغطة المستخدم */
    async function make(){
      var my=++job, pv=body.querySelector('.sks-pv'), btn=body.querySelector('.sks-pdf');
      pv.textContent='جارٍ تجهيز ملف العرض...'; btn.disabled=true; btn.textContent='إرسال ملف PDF';
      try{
        var r=await pdf(chosen); if(my!==job) return;
        result=r; pv.innerHTML='<img alt="معاينة ملف العرض" src="'+r.preview+'">'; btn.disabled=false;
        var mobile=canShareFile(r.file);
        btn.textContent=mobile?'إرسال ملف PDF':'تحميل ملف PDF وفتح واتساب';
        body.querySelector('.sks-h').textContent=mobile
          ?'لإرسال الملف اختر واتساب ثم العميل. إذا كان رقمه غير محفوظ عندك، أرسل رسالة واتساب أولاً لتظهر محادثته في القائمة.'
          :'بعد التحميل أرفق الملف داخل محادثة العميل في واتساب.';
      }catch(e){
        if(my!==job) return; console.error('[SharkShare]',e);
        pv.textContent='تعذّر تجهيز الملف. تأكد من الإنترنت ثم أعد المحاولة.'; btn.disabled=false; btn.textContent='إعادة المحاولة';
      }
    }

    body.innerHTML='<div class="sks-pv">جارٍ تحميل العروض...</div>';
    var opened=job;
    Promise.resolve(typeof opts.offers==='function'?opts.offers():opts.offers).catch(function(){ return []; }).then(function(list){
      if(job!==opened) return;
      var all=list||[], pre=opts.offerId&&all.find(function(o){ return o.id===opts.offerId; });
      offers=all.filter(function(o){ return o.status!=='sold'; });
      if(pre) choose(pre); else pick();
    });
    bg.querySelector('.sks-x').focus();
  }

  window.SharkShare={open:open,pdf:pdf,shareFile:shareFile};
})();
