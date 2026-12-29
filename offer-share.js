/* ══════════════════════════════════════════════
   SharkShare — مشاركة العروض بملف PDF موحّد من كل الصفحات
   التصميم المعتمد: الترويسة والتذييل (assets/offer-frame.jpg) وصفحة التواصل الأخيرة
   (assets/offer-contact.jpg) ثابتة، ويتغير فقط العنوان والتفاصيل والصور ورقم الإعلان.
   • SharkShare.open()  نافذة المشاركة: اختيار العرض ← رسالة واتساب ← ملف PDF
   • SharkShare.pdf()   يولّد الملف فقط
   ══════════════════════════════════════════════ */
(function(){
  var JSPDF='assets/vendor/jspdf-2.5.1.umd.min.js'; /* نسخة محلية: لا تعتمد على موقع خارجي */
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

  /* ── مكتبة PDF تُحمَّل عند الحاجة فقط ── */
  var _lib=null;
  function lib(){
    if(window.jspdf) return Promise.resolve();
    if(!_lib) _lib=new Promise(function(res,rej){
      var s=document.createElement('script'); s.src=pageBase()+JSPDF; s.onload=res;
      s.onerror=function(){ _lib=null; s.remove(); rej(new Error('تحميل مكتبة PDF')); };
      document.head.appendChild(s);
    });
    return _lib;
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

  /* روابط Google Drive لا تسمح بالرسم داخل الملف، ورابط lh3 لنفس الصورة يسمح. رابط المجلد ليس صورة */
  function image(src){
    if(!src||/drive\.google\.com\/drive\/(u\/\d+\/)?folders\//.test(src)) return Promise.resolve(null);
    var id=/^https?:\/\/(drive|docs)\.google\.com\//.test(src)&&(src.match(/\/d\/([\w-]{20,})/)||src.match(/[?&]id=([\w-]{20,})/));
    return id?loadImage('https://lh3.googleusercontent.com/d/'+id[1]+'=w1600').then(function(i){ return i||loadImage(src); }):loadImage(src);
  }
  function loadImage(src){
    return withTimeout(new Promise(function(res){
      var img=new Image(); if(!/^data:/.test(src)) img.crossOrigin='anonymous';
      img.onload=function(){ res(img.naturalWidth?img:null); }; img.onerror=function(){ res(null); };
      img.src=src;
    }),20000).catch(function(){ return null; });
  }

  /* ══════════ تصميم ملف العرض ══════════
     القياسات مأخوذة من ملف التصميم. الرسم مباشر على canvas بدون نسخ الصفحة،
     حتى يعمل بسرعة على كل الجوالات. كل دالة في الأسفل ترسم جزءاً من التصميم. */
  var NAVY='#082336', GREY='#5d6068', BEIGE='#e4e1da';
  function painter(){
    var c=document.createElement('canvas'); c.width=PAGE_W*2; c.height=PAGE_H*2;
    var x=c.getContext('2d'); if(!x) throw new Error('ذاكرة الجهاز');
    x.scale(2,2); x.imageSmoothingQuality='high';
    var P={canvas:c, links:[]};
    P.clear=function(){ P.links=[]; x.fillStyle='#fff'; x.fillRect(0,0,PAGE_W,PAGE_H); };
    /* r: استدارة كل الزوايا، bl: الزاوية السفلية اليسرى فقط */
    function path(l,t,w,h,r,bl){
      r=r||0; bl=bl||r; x.beginPath(); x.moveTo(l+r,t); x.arcTo(l+w,t,l+w,t+h,r); x.arcTo(l+w,t+h,l,t+h,r); x.arcTo(l,t+h,l,t,bl); x.arcTo(l,t,l+w,t,r); x.closePath();
    }
    P.box=function(l,t,w,h,color,r,bl){ path(l,t,w,h,r,bl); x.fillStyle=color; x.fill(); };
    P.image=function(img,l,t,w,h,bl,contain,alpha){
      var k=Math[contain?'min':'max'](w/img.naturalWidth,h/img.naturalHeight), iw=img.naturalWidth*k, ih=img.naturalHeight*k;
      x.save(); path(l,t,w,h,0,bl); x.clip(); x.globalAlpha=alpha||1;
      x.drawImage(img,l+(w-iw)/2,t+(h-ih)/2,iw,ih); x.restore();
    };
    P.font=function(size,weight){ x.font=weight+' '+size+'px Changa, "IBM Plex Sans Arabic", Tahoma, Arial, sans-serif'; x.direction='rtl'; x.textBaseline='alphabetic'; };
    P.width=function(t){ return x.measureText(t).width; };
    /* سطر داخل مساحة عرضها w: يصغر الخط حتى يتسع. يرجع عرض النص */
    P.text=function(t,l,top,w,size,o){
      o=o||{}; var weight=o.weight||400, h=size*1.8, f=size; P.font(f,weight);
      while(P.width(t)>w&&f>9){ f-=0.5; P.font(f,weight); }
      var tw=P.width(t), at=o.center?l+w/2+tw/2:l+w;
      if(o.back){ x.fillStyle=o.back; x.fillRect(at-tw-10,top,tw+10,h); }
      x.textAlign='right'; if(o.ltr) x.direction='ltr'; x.fillStyle=o.color||NAVY; x.fillText(t,at,top+h/2+f*0.342); return tw;
    };
    P.wrap=function(t,w,size){
      P.font(size,400); var out=[];
      t.split('\n').forEach(function(par){
        var cur='';
        par.trim().split(/\s+/).forEach(function(word){ var next=cur?cur+' '+word:word; if(cur&&P.width(next)>w){ out.push(cur); cur=word; } else cur=next; });
        out.push(cur);
      });
      return out;
    };
    P.link=function(l,t,w,h,url){ P.links.push([l,t,w,h,url]); };
    return P;
  }

  function drawTab(P,y,label,no){
    P.box(577,y,201,43,NAVY,0,30);
    if(no){ P.text(label,665,y-2,98,23,{color:'#fff'}); P.text(no,590,y-2,60,25,{color:'#fff',center:true}); }
    else P.text(label,600,y-2,163,23,{color:'#fff'});
  }
  function drawArea(P,v,l,top,w){
    var p=(num(v)||String(v)).split('.'), at=l+w;
    if(p[1]) at-=P.text('.'+p[1],l,top+11,at-l,18,{ltr:true});
    at-=P.text(p[0],l,top,at-l,27,{weight:600});
    P.text('م²',l,top+4,at-l-7,24,{weight:500});
  }
  /* list: [العنوان، القيمة، حجم الخط] */
  function drawCards(P,y,list){
    list.filter(Boolean).slice(0,3).forEach(function(c,i){
      var l=[549,298,46][i];
      P.box(l,y,226,111,BEIGE,8); P.text(c[0],l+8,y-2,210,20,{color:GREY});
      if(c[2]==='area') drawArea(P,c[1],l+8,y+42,210); else P.text(c[1],l+8,y+42,210,c[2]||24,{weight:500});
    });
  }
  function drawPlot(P,y,p,type){
    drawTab(P,y,'قطعة رقم',p.no);
    drawCards(P,y+54,[p.facade&&['واجهة العقار',p.facade,18],p.area&&['المساحة',p.area,'area'],['نوع العقار',type]]);
  }

  /* يرسم صفحات العرض بالترتيب، ويستدعي done بعد اكتمال كل صفحة */
  async function drawPages(P,d,done){
    function sheet(){
      P.clear(); P.image(d.frame,0,0,PAGE_W,PAGE_H);
      P.text(d.title,60,134,677,27,{weight:500,back:'#fff'});
      P.link(36,1064,250,76,SITE); P.link(600,1086,180,36,d.mapsUrl);
    }
    var first=d.plots[0], second=d.plots[1];
    sheet();
    if(d.cover) P.image(d.cover,44,192,734,473,94);
    else{ P.box(44,192,734,473,BEIGE,0,94); if(d.mark) P.image(d.mark,346,354,130,148,0,true,0.35); }
    if(d.plan){ P.box(67,321,276,37,'#052c40'); P.text('روكي المخطط',67,320,276,20,{color:'#fff',center:true}); P.box(66,361,277,237,'#fff',0,56); P.image(d.plan,66,361,277,237,56,true); }
    if(second){
      /* قطعتان: كما في التصميم، والسعر ورقم الإعلان بجانب العنوان الأول */
      var extra=[d.price&&'السعر: '+d.price,d.rega&&'رقم الإعلان: '+d.rega].filter(Boolean).join('      ');
      if(extra) P.text(extra,46,678,515,17);
      drawPlot(P,678,first,d.type); drawPlot(P,869,second,d.type);
    }else{
      var facade=(first&&first.facade)||d.facade, area=(first&&first.area)||d.area, loc=d.loc&&['الموقع',d.loc,18];
      drawTab(P,678,first?'قطعة رقم':'تفاصيل العقار',first&&first.no);
      drawCards(P,732,[facade?['واجهة العقار',facade,18]:loc,area&&['المساحة',area,'area'],['نوع العقار',d.type]]);
      drawTab(P,869,'تفاصيل العرض');
      drawCards(P,923,[['السعر',d.price||'عند التواصل'],d.rega&&['رقم الإعلان',d.rega],facade&&loc]);
    }
    await done();
    for(var i=2;i<d.plots.length;i+=4){
      sheet(); d.plots.slice(i,i+4).forEach(function(p,j){ drawPlot(P,192+j*191,p,d.type); }); await done();
    }

    /* المميزات والوصف والصور الإضافية: تنتقل لصفحة جديدة إذا امتلأت الصفحة */
    var BOTTOM=1040, y=0;
    async function room(h){ if(y&&y+h<=BOTTOM) return; if(y) await done(); sheet(); y=192; }
    if(d.features.length){
      await room(70); P.text('المميزات',46,y,730,19,{weight:500}); y+=38;
      for(i=0;i<d.features.length;i+=2){
        await room(30);
        d.features.slice(i,i+2).forEach(function(f,n){ var l=n?46:411; P.box(l+358,y+12,7,7,NAVY); P.text(f,l+10,y,338,16); });
        y+=30;
      }
      y+=14;
    }
    if(d.desc){
      var lines=P.wrap(d.desc,730,16);
      await room(70); P.text('الوصف',46,y,730,19,{weight:500}); y+=36;
      for(i=0;i<lines.length;i++){ await room(28); if(lines[i]) P.text(lines[i],46,y,732,16); y+=28; }
      y+=20;
    }
    for(i=0;i<d.gallery.length;i+=2){
      await room(232);
      d.gallery.slice(i,i+2).forEach(function(g,n){ P.image(g,n?46:417,y,359,232,30); });
      y+=246;
    }
    if(y) await done();

    P.clear(); P.image(d.contact,0,0,PAGE_W,PAGE_H);
    if(WAFI_LICENSE) P.text('رقم رخصة وافي: '+WAFI_LICENSE,180,376,468,19,{weight:500,center:true,back:'#fff'});
    P.link(179,879,470,124,CONTACT_WA); P.link(179,1036,470,102,CONTACT_WA);
    await done();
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
    await Promise.all([lib(),fonts()]);
    var o=await complete(offer), base=pageBase()+'assets/';
    var gallery=(Array.isArray(o.gallery)?o.gallery:String(o.gallery||'').split('\n')).filter(function(u){ return u&&!/\/folders\//.test(u.slice(0,200)); }).slice(0,6);
    var pics=await Promise.all([image(base+'offer-frame.jpg'),image(base+'offer-contact.jpg'),image(o.coverImg||o.img||gallery.shift()),image(o.planImg),image(base+'Logos/shark-mark-black.png')].concat(gallery.map(image)));
    if(!pics[0]||!pics[1]) throw new Error('تحميل صور التصميم');
    var lat=o.lat||o.latitude, lng=o.lng||o.lon||o.longitude, loc=offerLoc(o), title=String(offerTitle(o));
    var P=painter(), k=210/PAGE_W, preview='', doc=new jspdf.jsPDF({orientation:'portrait',unit:'mm',format:'a4'});
    try{
      await drawPages(P,{
        frame:pics[0], contact:pics[1], cover:pics[2], plan:pics[3], mark:pics[4], gallery:pics.slice(5).filter(Boolean),
        title:title, type:String(TYPES[o.type]||o.type||'عقار'), loc:loc, price:offerPrice(o), area:o.area, facade:String(o.facade||''), plots:parsePlots(o.plots),
        rega:String(o.regaNo||o.rega||''), desc:String(o.desc||o.description||'').trim(), features:Array.isArray(o.features)?o.features.filter(Boolean).map(String):[],
        mapsUrl:lat&&lng?'https://www.google.com/maps?q='+lat+','+lng:(loc?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(loc):offerUrl(o))
      },async function(){
        var img=P.canvas.toDataURL('image/jpeg',0.9);
        if(img.length<5000) throw new Error('ذاكرة الجهاز');
        if(preview) doc.addPage(); else preview=img;
        doc.addImage(img,'JPEG',0,0,210,297,undefined,'FAST');
        P.links.forEach(function(l){ doc.link(l[0]*k,l[1]*k,l[2]*k,l[3]*k,{url:l[4]}); });
        await new Promise(function(r){ setTimeout(r,0); }); /* يترك الصفحة تستجيب بين الصفحات */
      });
    }finally{ P.canvas.width=P.canvas.height=0; }
    var name='عرض-'+(title.replace(/[^\u0621-\u064A\u0660-\u0669a-zA-Z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40)||'شارك')+'.pdf';
    return {file:new File([doc.output('blob')],name,{type:'application/pdf'}),preview:preview,title:title};
  }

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
        pv.textContent='تعذّر تجهيز الملف. تأكد من الإنترنت ثم أعد المحاولة. (السبب: '+e.message+')'; btn.disabled=false; btn.textContent='إعادة المحاولة';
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
