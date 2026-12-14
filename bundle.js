/* Sharek — شارك العقارية. One classic script: window.Sharek = render helpers + sample data + behaviour.
   Every render function returns an HTML string styled by bundle.css; Sharek.wire(root) adds behaviour. */
(function () {
  "use strict";

  /* ───────── Icons: 24px grid, 1.5 stroke, round caps — one outline family ───────── */
  var ICONS = {
    menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    "arrow-left": '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    "arrow-up-left": '<path d="M17 17L7 7M7 15V7h8"/>',
    "chevron-left": '<path d="M15 6l-6 6 6 6"/>',
    "chevron-down": '<path d="M6 9l6 6 6-6"/>',
    whatsapp: '<path d="M4.5 19.5l1.1-3.6A8 8 0 1 1 8.3 18.6z"/><path d="M9.3 8.7c.2-.4.5-.5.8-.5h.4c.2 0 .4.1.5.4l.6 1.4c.1.2 0 .5-.1.6l-.5.6c.5 1 1.3 1.8 2.3 2.3l.6-.5c.2-.2.4-.2.6-.1l1.4.6c.3.1.4.3.4.5v.4c0 .3-.1.6-.5.8-.6.4-1.4.5-2.1.2-2.1-.8-3.7-2.4-4.5-4.5-.3-.7-.2-1.5.2-2.1z"/>',
    "map-pin": '<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    map: '<path d="M9 4L3 6.5V20l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    area: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    all: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
    warehouse: '<path d="M3 20V9l9-5 9 5v11"/><path d="M7 20v-7h10v7M7 16.5h10"/>',
    villa: '<path d="M3 11l9-7 9 7"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
    land: '<path d="M12 3l9 4.5-9 4.5-9-4.5z"/><path d="M3 12l9 4.5 9-4.5M3 16.5L12 21l9-4.5"/>',
    commercial: '<path d="M4 9l1.5-5h13L20 9"/><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0"/><path d="M5 11.5V20h14v-8.5M10 20v-4h4v4"/>',
    apartment: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10.5 21v-3h3v3"/>',
    building: '<path d="M3 21h18M5 21V8l6-4v17M11 21V10l8 3v8"/><path d="M8 11v.01M8 14v.01M8 17v.01M15 15v.01M15 18v.01"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16l3.5-4 3 2.5L20 8"/>',
    coins: '<ellipse cx="12" cy="6.5" rx="7" ry="2.5"/><path d="M5 6.5v5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5M5 11.5v5c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    "check-circle": '<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.5 2.5 5-5.2"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    bolt: '<path d="M13 3L5 13.5h6L10 21l9-11h-6z"/>',
    support: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13" width="4" height="6" rx="1.5"/><rect x="17" y="13" width="4" height="6" rx="1.5"/><path d="M19 19c0 1.5-2 2.5-5 2.5"/>',
    megaphone: '<path d="M4 10v4a1 1 0 0 0 1 1h2l8 4.5v-15L7 9H5a1 1 0 0 0-1 1z"/><path d="M18.5 9a3.5 3.5 0 0 1 0 6M7 15l1.2 5h2.5L9.6 15.6"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    pen: '<path d="M4 20l4.5-1L19 8.5a2.1 2.1 0 0 0-3-3L5.5 16z"/><path d="M14.5 7l2.5 2.5"/>',
    plan: '<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5V3h6v1.5M9 10h6M9 13.5h6M9 17h3.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l2.5 2.5M14 9l2 2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
    note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8.5 9h7M8.5 12.5h4"/>',
    heart: '<path d="M12 20s-7.5-4.5-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.5-7.5 10-7.5 10z"/>',
    share: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6h14v-6"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.01"/>',
    alert: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5v5M12 16v.01"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.01"/>',
    x: '<path d="M4 4h4l12 16h-4zM20 4l-6.6 7.3M4 20l6.6-7.3"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    locate: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22"/>',
    "arrow-right": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.5v.01M12 16v-5.5M12 13a2.5 2.5 0 0 1 5 0v3"/>'
  };
  function icon(name, size) {
    var s = size || 20;
    return '<svg class="sk-ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* The official Sharek logo, used as supplied (PNG uploads). Ink version on light grounds, ivory version on dark. */
  var LOGO = { ink: "/_blob/a3065fba43532ffaab03cd420a364f86", light: "/_blob/1351314a422550b61a1a6501760148ac" };
  function logo(opts) {
    opts = opts || {};
    return '<a class="sk-logo' + (opts.inverse ? " sk-logo--inverse" : "") + (opts.size ? " sk-logo--" + opts.size : "") + '" href="#top" aria-label="شارك العقارية — الرئيسية">' +
      '<img class="sk-logo__img sk-logo__img--ink" src="' + LOGO.ink + '" alt="شارك — شركة ركن شارك العقارية">' +
      '<img class="sk-logo__img sk-logo__img--light" src="' + LOGO.light + '" alt="" aria-hidden="true"></a>';
  }

  /* ───────── Image placeholders (flat architectural silhouettes in photo-* tokens) ───────── */
  function photo(kind, v) {
    v = v || 0;
    var sx = [300, 92, 236, 330][v % 4];
    var sky = '<rect class="p-sky" width="400" height="300"/><circle class="p-sun" cx="' + sx + '" cy="78" r="32"/>';
    var hills = '<path class="p-mid" d="M0 218 Q90 182 180 206 T400 196 V300 H0z" opacity=".55"/>';
    var ground = '<rect class="p-mid" x="0" y="232" width="400" height="68"/>';
    var b = "";
    if (kind === "villa") {
      b = '<rect class="p-deep" x="84" y="126" width="232" height="106"/><rect class="p-dark" x="66" y="118" width="268" height="10"/>' +
        '<rect class="p-deep" x="150" y="74" width="150" height="46"/><rect class="p-dark" x="140" y="66" width="170" height="9"/>' +
        '<rect class="p-sun" x="168" y="86" width="36" height="24"/><rect class="p-sun" x="220" y="86" width="60" height="24"/>' +
        '<rect class="p-sun" x="104" y="146" width="54" height="40"/><rect class="p-dark" x="182" y="160" width="40" height="72"/><rect class="p-sun" x="244" y="146" width="54" height="40"/>' +
        '<path class="p-line" d="M346 232 V150"/><path class="p-dark" d="M346 150 q-22 -4 -34 10 q18 -6 34 -4 q-14 6 -20 22 q14 -16 20 -16 q8 6 14 20 q0 -16 -10 -22 q16 0 30 8 q-12 -16 -34 -14z"/>';
    } else if (kind === "warehouse") {
      b = '<path class="p-deep" d="M40 232 V140 L200 98 L360 140 V232z"/><path class="p-dark" d="M30 142 L200 92 L370 142 L362 148 L200 102 L38 148z"/>' +
        '<rect class="p-dark" x="78" y="166" width="70" height="66"/><rect class="p-dark" x="166" y="166" width="70" height="66"/><rect class="p-dark" x="254" y="166" width="70" height="66"/>' +
        '<path class="p-line" d="M78 182h70M78 198h70M78 214h70M166 182h70M166 198h70M166 214h70M254 182h70M254 198h70M254 214h70" opacity=".5"/>';
    } else if (kind === "land") {
      b = '<path class="p-mid" d="M0 190 Q120 170 230 186 T400 176 V300 H0z"/><path class="p-deep" d="M40 300 L140 206 H300 L380 300z" opacity=".55"/>' +
        '<path class="p-dash" d="M140 206 L40 300 M300 206 L380 300 M220 206 V300 M120 250 H340"/>' +
        '<path class="p-line" d="M300 206 V168"/><path class="p-dark" d="M300 168 h26 l-6 8 6 8 h-26z"/>';
      ground = "";
    } else if (kind === "commercial") {
      b = '<rect class="p-deep" x="30" y="104" width="340" height="128"/><rect class="p-dark" x="30" y="96" width="340" height="12"/>' +
        '<rect class="p-sun" x="48" y="122" width="304" height="14" opacity=".7"/>' +
        '<rect class="p-sun" x="48" y="156" width="88" height="76"/><rect class="p-sun" x="156" y="156" width="88" height="76"/><rect class="p-sun" x="264" y="156" width="88" height="76"/>' +
        '<path class="p-dark" d="M44 150 h96 l-6 -10 h-84z M152 150 h96 l-6 -10 h-84z M260 150 h96 l-6 -10 h-84z"/>' +
        '<path class="p-line" d="M92 156v76M200 156v76M308 156v76"/>';
    } else if (kind === "apartment") {
      b = '<rect class="p-deep" x="132" y="40" width="136" height="192"/><rect class="p-dark" x="124" y="34" width="152" height="10"/>' +
        '<rect class="p-mid" x="60" y="132" width="72" height="100"/><rect class="p-mid" x="268" y="112" width="84" height="120"/>';
      for (var r = 0; r < 7; r++) for (var c = 0; c < 4; c++) b += '<rect class="' + ((r + c + v) % 5 === 0 ? "p-dark" : "p-sun") + '" x="' + (146 + c * 30) + '" y="' + (56 + r * 24) + '" width="18" height="14"/>';
    } else { /* project: a compound of houses */
      b = '<path class="p-mid" d="M0 212 H400 V300 H0z"/>';
      for (var i = 0; i < 5; i++) {
        var x = 18 + i * 78, h = 54 + (i % 2) * 16;
        b += '<rect class="p-deep" x="' + x + '" y="' + (212 - h) + '" width="64" height="' + h + '"/><rect class="p-dark" x="' + (x - 4) + '" y="' + (206 - h) + '" width="72" height="8"/><rect class="p-sun" x="' + (x + 10) + '" y="' + (226 - h) + '" width="18" height="14"/><rect class="p-sun" x="' + (x + 36) + '" y="' + (226 - h) + '" width="18" height="14"/>';
      }
      b += '<path class="p-dash" d="M0 256 H400"/>';
    }
    return '<svg class="sk-photo" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + sky + hills + b + ground + "</svg>";
  }

  /* ───────── Sample data (illustrative — replace with live listings) ───────── */
  var TYPES = [
    { id: "all", label: "الكل", icon: "all" },
    { id: "warehouse", label: "مستودعات", one: "مستودع", icon: "warehouse" },
    { id: "villa", label: "فلل", one: "فيلا", icon: "villa" },
    { id: "land", label: "أراضي", one: "أرض", icon: "land" },
    { id: "commercial", label: "تجاري", one: "تجاري", icon: "commercial" },
    { id: "apartment", label: "شقق", one: "شقة", icon: "apartment" }
  ];
  var OFFERS = [
    { id: "SH-1042", type: "villa", lon: 46.62, lat: 24.98, deal: "للبيع", title: "فيلا دوبلكس بتشطيب فاخر", city: "الرياض", district: "حي الملقا", price: 3950000, area: 420, v: 0,
      feats: ["5 غرف نوم", "مسبح خاص", "مدخل سيارة", "ملحق خارجي"], desc: "فيلا على شارع 20 متر بواجهة شمالية، تشطيب حديث وأنظمة منزل ذكي، قريبة من طريق الملك سلمان والخدمات." },
    { id: "SH-1037", type: "warehouse", lon: 46.86, lat: 24.52, deal: "للبيع", title: "مستودع تخزين بمواصفات حديثة", city: "الرياض", district: "حي السلي", price: 2400000, area: 1800, v: 1,
      feats: ["ارتفاع 9 م", "3 أبواب تحميل", "دفاع مدني", "مكاتب إدارية"], desc: "مستودع مرخّص بقرب الطريق الدائري الشرقي، مناسب للتخزين والتوزيع، مع ساحة مناورة واسعة." },
    { id: "SH-1029", type: "land", lon: 39.12, lat: 21.78, deal: "للبيع", title: "أرض سكنية على شارعين", city: "جدة", district: "أبحر الشمالية", price: 1650000, area: 600, v: 2,
      feats: ["صك إلكتروني", "شارعين", "قريبة من البحر", "خدمات مكتملة"], desc: "أرض زاوية بموقع هادئ ومخطط معتمد، مناسبة لفيلا أو دوبلكس، على بُعد دقائق من الكورنيش." },
    { id: "SH-1051", type: "commercial", lon: 50.05, lat: 26.43, deal: "للإيجار", title: "معارض تجارية على طريق رئيسي", city: "الدمام", district: "حي الفيصلية", price: 520000, per: "سنويًا", area: 950, v: 3,
      feats: ["3 معارض", "واجهة 45 م", "مواقف أمامية", "رخصة تجارية"], desc: "معارض بواجهة زجاجية على طريق رئيسي بحركة عالية، مناسبة للعلامات التجارية والمطاعم." },
    { id: "SH-1046", type: "apartment", lon: 50.24, lat: 26.18, deal: "للبيع", title: "شقة ثلاث غرف بإطلالة مفتوحة", city: "الخبر", district: "حي العقربية", price: 780000, area: 165, v: 1,
      feats: ["3 غرف نوم", "مصعد", "موقف خاص", "مطبخ راكب"], desc: "شقة في دور متوسط بإطلالة مفتوحة، في عمارة حديثة قريبة من المدارس ومراكز التسوّق." },
    { id: "SH-1033", type: "villa", lon: 39.62, lat: 24.44, deal: "للبيع", title: "فيلا مستقلة مع حديقة", city: "المدينة المنورة", district: "حي العزيزية", price: 2300000, area: 375, v: 2,
      feats: ["4 غرف نوم", "حديقة", "غرفة سائق", "قريبة من الخدمات"], desc: "فيلا مستقلة بحديقة أمامية وتوزيع عملي للمساحات، في حي سكني هادئ." }
  ];
  var PROJECTS = [
    { id: "PR-01", lon: 46.70, lat: 25.12, name: "ضاحية النخيل", city: "الرياض", district: "شمال الرياض", partner: "الأفق للتطوير", total: 240, avail: 86, from: 890000, v: 0 },
    { id: "PR-02", lon: 43.97, lat: 26.36, name: "مخطط درّة الشمال", city: "بريدة", district: "القصيم", partner: "دار الإعمار", total: 180, avail: 112, from: 420000, v: 1 },
    { id: "PR-03", lon: 39.10, lat: 21.98, name: "مرسى الواجهة", city: "جدة", district: "أبحر", partner: "السواحل العقارية", total: 96, avail: 21, from: 1250000, v: 2 }
  ];
  function typeOf(id) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i].id === id) return TYPES[i]; return TYPES[0]; }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function money(n, per) {
    if (!n) return '<span class="sk-price sk-price--call">عند الاتصال</span>';
    return '<span class="sk-price"><span class="sk-num">' + fmt(n) + "</span><small>ر.س" + (per ? " / " + per : "") + "</small></span>";
  }
  function offerById(id) { for (var i = 0; i < OFFERS.length; i++) if (OFFERS[i].id === id) return OFFERS[i]; return OFFERS[0]; }
  var WA = "https://wa.me/966500000000";

  /* ───────── Components ───────── */
  function nav(active) {
    var links = [["#offers", "العروض"], ["#projects", "المشاريع"], ["#services", "خدماتنا"], ["#about", "من نحن"]];
    var l = links.map(function (x) { return '<a href="' + x[0] + '"' + (active === x[0] ? ' class="is-active"' : "") + ">" + x[1] + "</a>"; }).join("");
    var m = links.map(function (x) { return '<a href="' + x[0] + '">' + x[1] + icon("chevron-left", 18) + "</a>"; }).join("");
    var mapLink = '<a href="map.html" class="sk-nav__map-link">' + icon("map", 18) + "الخريطة</a>";
    return '<header class="sk-nav" data-sk="nav"><div class="sk-nav__in">' + logo() +
      '<nav class="sk-nav__links" aria-label="الرئيسية">' + l + mapLink + "</nav>" +
      '<div class="sk-nav__end"><a class="sk-btn sk-btn--wa sk-btn--sm sk-nav__wa-full" href="' + WA + '" target="_blank" rel="noopener">' + icon("whatsapp", 18) + "تواصل واتساب</a>" +
      '<a class="sk-btn sk-btn--wa sk-btn--icon sk-nav__wa-ic" href="' + WA + '" target="_blank" rel="noopener" aria-label="واتساب">' + icon("whatsapp") + "</a>" +
      '<button class="sk-btn sk-btn--outline sk-btn--icon sk-nav__burger" data-sk-act="menu" aria-expanded="false" aria-label="القائمة">' + icon("menu") + "</button></div></div>" +
      '<div class="sk-nav__menu">' + m + '<a class="sk-btn sk-btn--wa sk-btn--block" href="' + WA + '">' + icon("whatsapp", 18) + "تواصل واتساب</a></div></header>";
  }

  function hero() {
    return '<section class="sk-hero" id="top"><div><span class="sk-eyebrow">وساطة وتسويق عقاري · المملكة العربية السعودية</span>' +
      '<h1 class="sk-hero__title">عقارات شارك<br><em>في كل مكان</em></h1>' +
      '<p class="sk-hero__lead">نسوّق عقارك باحتراف ونوصلك بالفرصة المناسبة — بيع، شراء، واستثمار في مشاريع شركائنا بشفافية كاملة.</p>' +
      '<div class="sk-hero__cta"><a class="sk-btn sk-btn--primary" href="#offers">تصفّح العروض' + icon("arrow-left", 18) + "</a>" +
      '<a class="sk-btn sk-btn--outline" href="' + WA + '" target="_blank" rel="noopener">' + icon("whatsapp", 18) + "تواصل واتساب</a></div>" +
      '<div class="sk-stats">' + stat("+20", "مدينة") + stat("+10M", "قيمة الصفقات") + stat("+500", "عميل") + "</div></div>" +
      '</section>';
  }
  function stat(v, l) { return '<div class="sk-stat"><span class="sk-stat__v sk-num">' + v + '</span><span class="sk-stat__l">' + l + "</span></div>"; }

  function chips(active) {
    return '<div class="sk-chips" role="toolbar" aria-label="تصفية العروض">' + TYPES.map(function (t) {
      var n = t.id === "all" ? OFFERS.length : OFFERS.filter(function (o) { return o.type === t.id; }).length;
      return '<button class="sk-chip" data-sk-act="filter" data-type="' + t.id + '" aria-pressed="' + (t.id === (active || "all")) + '">' + icon(t.icon, 18) + t.label + ' <span class="sk-chip__n sk-num">' + n + "</span></button>";
    }).join("") + "</div>";
  }

  function offerCard(o) {
    var t = typeOf(o.type);
    return '<article class="sk-card" data-type="' + o.type + '">' +
      '<div class="sk-card__media" data-sk-act="detail" data-id="' + o.id + '">' + photo(o.type, o.v) +
      '<span class="sk-badge">' + icon(t.icon, 14) + t.one + " · " + o.deal + "</span>" +
      '<button class="sk-card__fav" data-sk-act="fav" aria-pressed="false" aria-label="حفظ">' + icon("heart", 18) + "</button></div>" +
      '<div class="sk-card__body"><h3 class="sk-card__title" data-sk-act="detail" data-id="' + o.id + '">' + o.title + "</h3>" +
      '<div class="sk-meta">' + icon("map-pin", 16) + o.city + "، " + o.district + "</div>" +
      '<div class="sk-card__facts">' + money(o.price, o.per) + '<span class="sk-meta">' + icon("area", 16) + '<span class="sk-num">' + fmt(o.area) + "</span> م²</span></div>" +
      '<div class="sk-card__actions" style="display:flex;gap:8px"><button class="sk-btn sk-btn--outline sk-btn--sm" style="flex:1" data-sk-act="interest" data-id="' + o.id + '">' + icon("heart", 18) + 'تسجيل اهتمام</button>' +
      '<button class="sk-btn sk-btn--ghost sk-btn--icon sk-btn--sm" style="width:40px;height:40px;flex-shrink:0" data-sk-act="share" data-id="' + o.id + '" aria-label="مشاركة">' + icon("share", 18) + '</button></div></div></article>';
  }

  function offersSection() {
    return '<section class="sk-sec" id="offers"><div class="sk-sec__head"><div><span class="sk-eyebrow">عروض مختارة</span><h2 class="sk-h1">العروض المتاحة</h2></div>' +
      '<a class="sk-link" href="#offers">عرض الكل' + icon("arrow-left", 16) + "</a></div>" + chips() +
      '<div class="sk-grid sk-grid--rail" data-sk="offers">' + OFFERS.map(offerCard).join("") + "</div>" +
      '<div class="sk-empty" data-sk="empty" hidden>لا توجد عروض في هذا التصنيف حاليًا — <a class="sk-link" href="' + WA + '">أخبرنا بطلبك</a></div></section>';
  }

  function projectCard(p) {
    var res = p.total - p.avail, pct = Math.round((res / p.total) * 100);
    return '<article class="sk-card"><div class="sk-card__media">' + photo("project", p.v) + '<span class="sk-badge sk-badge--dot">نطلقه الآن</span></div>' +
      '<div class="sk-card__body"><div class="sk-partner">' + icon("building", 16) + "بالشراكة مع <b>" + p.partner + "</b></div>" +
      '<h3 class="sk-card__title">' + p.name + '</h3><div class="sk-meta">' + icon("map-pin", 16) + p.city + "، " + p.district + "</div>" +
      '<div class="sk-units"><div><b class="sk-num">' + p.total + '</b><span>إجمالي القطع</span></div><div class="is-ok"><b class="sk-num">' + p.avail + '</b><span>متاح</span></div><div class="is-res"><b class="sk-num">' + res + "</b><span>محجوز</span></div></div>" +
      '<div class="sk-progress"><div class="sk-progress__row"><span>نسبة الحجز</span><span class="sk-num">' + pct + '%</span></div><div class="sk-progress__bar" role="progressbar" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100" aria-label="نسبة الحجز"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="sk-from"><div><span>تبدأ من</span>' + money(p.from) + '</div><a class="sk-btn sk-btn--primary sk-btn--sm" href="project.html?id=' + encodeURIComponent(p.id || '') + '">عرض المشروع' + icon("arrow-left", 16) + "</a></div></div></article>";
  }

  function projectsSection() {
    return '<section class="sk-sec" id="projects" style="padding-top:0"><div class="sk-sec__head"><div><span class="sk-eyebrow">بالشراكة مع المطوّرين</span><h2 class="sk-h1">مشاريع الشركاء</h2></div>' +
      '<a class="sk-link" href="map.html">' + icon("map", 16) + "عرض المشاريع على الخريطة</a></div>" +
      '<div class="sk-rail">' + PROJECTS.map(projectCard).join("") + "</div></section>";
  }

  var SERVICES = [
    { icon: "megaphone", t: "طلب تسويق عقار", d: "اعرض عقارك معنا ونتولى التصوير والمحتوى والإعلان حتى البيع أو التأجير.", cta: "اطلب التسويق" },
    { icon: "coins", t: "مهتم بالاستثمار", d: "فرص مدروسة في الأراضي والتجاري والمستودعات بعوائد واضحة وتقييم سوقي.", cta: "استعرض الفرص" },
    { icon: "building", t: "مهتم بالمشاريع", d: "احجز قطعتك مبكرًا في مشاريع شركائنا بأسعار الإطلاق وخطط سداد مرنة.", cta: "سجّل في مشروع" },
    { icon: "key", t: "إدارة الأملاك", d: "نتولى إدارة عقارك كاملاً — تأجير، متابعة المستأجرين، صيانة، وتحصيل الإيجارات باحترافية.", cta: "اطلب الإدارة" }
  ];
  var STEPS = [
    { icon: "bulb", t: "نصنع الفكرة", d: "ندرس العقار والسوق ونحدد الزاوية التي تميّزه." },
    { icon: "pen", t: "نصمم المحتوى", d: "تصوير احترافي ونصوص وفيديو يليق بالعقار." },
    { icon: "plan", t: "نضع الخطة", d: "قنوات واستهداف وتسعير مبني على بيانات." },
    { icon: "key", t: "نُتمّ الصفقة", d: "تفاوض وتوثيق وتسليم حتى آخر خطوة." }
  ];
  function serviceCard(s) {
    return '<article class="sk-svc"><span class="sk-tile sk-tile--lg">' + icon(s.icon, 24) + "</span><h3>" + s.t + "</h3><p>" + s.d + '</p><a class="sk-link" href="' + WA + '">' + s.cta + icon("arrow-left", 16) + "</a></article>";
  }
  function processSteps() {
    return '<div class="sk-dark"><div class="sk-dark__head"><div><span class="sk-eyebrow">مراحل التسويق</span><h3 class="sk-h1" style="color:inherit">من الفكرة إلى الصفقة</h3></div></div><ol class="sk-steps">' +
      STEPS.map(function (s, i) { return '<li class="sk-step"><span class="sk-step__ic">' + icon(s.icon, 22) + '</span><div><span class="sk-step__n sk-num">0' + (i + 1) + "</span><h4>" + s.t + "</h4><p>" + s.d + "</p></div></li>"; }).join("") + "</ol></div>";
  }
  function servicesSection() {
    return '<section class="sk-sec" id="services" style="padding-top:0"><div class="sk-sec__head"><div><span class="sk-eyebrow">خدماتنا</span><h2 class="sk-h1">كيف نخدمك؟</h2><p class="sk-lead">اختر ما يناسبك ويتواصل معك مستشار مختص خلال ساعات العمل.</p></div></div>' +
      '<div class="sk-svcs">' + SERVICES.map(serviceCard).join("") + "</div>" + processSteps() + "</section>";
  }

  var VALUES = [
    { icon: "eye", t: "الشفافية", d: "معلومات كاملة وأسعار واضحة في كل عرض." },
    { icon: "bolt", t: "الكفاءة والسرعة", d: "استجابة فورية وإجراءات مختصرة." },
    { icon: "support", t: "خدمة ما بعد البيع", d: "نبقى معك بعد التوقيع وحتى الاستلام." },
    { icon: "megaphone", t: "التميز في التسويق", d: "محتوى احترافي يصل للمشتري الصحيح." }
  ];
  function valueCard(v) { return '<div class="sk-value"><span class="sk-tile">' + icon(v.icon) + "</span><h4>" + v.t + "</h4><p>" + v.d + "</p></div>"; }
  function aboutSection() {
    return '<section class="sk-sec" id="about" style="padding-top:0"><div class="sk-about"><div><span class="sk-eyebrow">من نحن</span><h2 class="sk-h1" style="margin-bottom:16px">شريكك العقاري الموثوق</h2>' +
      '<p class="sk-about__text">شارك العقارية شركة سعودية للوساطة والتسويق العقاري، نجمع الملّاك والمستثمرين والمطوّرين في منصة واحدة، ونقدّم كل عقار بالمحتوى الذي يستحقه حتى تتم الصفقة بثقة.</p></div>' +
      '<div class="sk-values">' + VALUES.map(valueCard).join("") + "</div></div></section>";
  }

  function cta() {
    return '<section class="sk-sec" style="padding-top:0"><div class="sk-cta"><div><h2>عندك عقار؟ <em>خلّنا نسوّقه لك.</em></h2><p>استشارة مجانية وتقييم مبدئي لعقارك خلال 24 ساعة.</p></div>' +
      '<div class="sk-cta__btns"><a class="sk-btn sk-btn--wa" href="' + WA + '">' + icon("whatsapp", 18) + 'تواصل واتساب</a><a class="sk-btn sk-btn--on-dark-outline" href="tel:+966500000000">' + icon("phone", 18) + "اتصل بنا</a></div></div></section>";
  }

  function footer() {
    return '<footer class="sk-foot"><div class="sk-foot__about">' + logo({ size: "lg" }) + "<p>وساطة وتسويق عقاري في أكثر من 20 مدينة سعودية.</p></div>" +
      '<div class="sk-foot__cols"><div><h5>روابط</h5><ul><li><a href="#offers">العروض</a></li><li><a href="#projects">المشاريع</a></li><li><a href="#services">خدماتنا</a></li><li><a href="#about">من نحن</a></li></ul></div>' +
      '<div><h5>تواصل</h5><ul><li><a href="' + WA + '">' + icon("whatsapp", 16) + "واتساب</a></li><li><a href=\"tel:+966539997060\">" + icon("phone", 16) + '<span class="sk-num">+966 53 999 7060</span></a></li><li>' + icon("mail", 16) + '<span class="sk-num">info@sharekre.sa</span></li></ul></div></div>' +
      '<div class="sk-foot__hours"><div><span class="sk-tile">' + icon("clock") + "</span><div><b>أوقات العمل</b><span>يوميًا 9 ص – 11 م</span></div></div>" +
      '<div><span class="sk-tile">' + icon("whatsapp") + "</span><div><b>واتساب</b><span>متاح 24 ساعة</span></div></div></div>" +
      '<div class="sk-foot__bottom"><span>© 2026 شارك العقارية. جميع الحقوق محفوظة.</span><span class="sk-social"><a href="#" aria-label="إنستغرام">' + icon("instagram", 18) + '</a><a href="#" aria-label="إكس">' + icon("x", 18) + '</a><a href="#" aria-label="لينكدإن">' + icon("linkedin", 18) + "</a></span></div></footer>";
  }

  function bottomBar(active) {
    var a = active || "offers";
    return '<nav class="sk-bbar" aria-label="تنقل سريع"><div class="sk-bbar__in"><a href="#offers"' + (a === "offers" ? ' class="is-active"' : "") + ">" + icon("all") + "العروض</a>" +
      '<a href="map.html"' + (a === "map" ? ' class="is-active"' : "") + ">" + icon("map") + "الخريطة</a>" +
      '<a class="sk-bbar__wa" href="' + WA + '">' + icon("whatsapp") + "واتساب</a></div></nav>";
  }

  function offerDetail(o, opts) {
    o = o || OFFERS[0]; opts = opts || {};
    var t = typeOf(o.type);
    var thumbs = [0, 1, 2, 3].map(function (i) { return '<button data-sk-act="thumb" data-v="' + ((o.v + i) % 4) + '" aria-current="' + (i === 0) + '" aria-label="صورة ' + (i + 1) + '">' + photo(o.type, (o.v + i) % 4) + "</button>"; }).join("");
    return '<div class="sk-dialog' + (opts.static ? " sk-dialog--static" : "") + '" role="dialog" aria-modal="true" aria-label="' + o.title + '" data-id="' + o.id + '">' +
      '<div class="sk-sheet__grab"></div><div class="sk-dialog__bar">' + (o.regaNo ? '<span class="sk-badge sk-badge--soft">رقم الإعلان <span class="sk-num">' + o.regaNo + '</span></span>' : '') +
      '<button class="sk-btn sk-btn--icon" data-sk-act="close" aria-label="إغلاق">' + icon("close") + "</button></div>" +
      '<div class="sk-detail"><div><div class="sk-detail__media" data-sk="main">' + photo(o.type, o.v) + '<span class="sk-badge">' + icon(t.icon, 14) + t.one + " · " + o.deal + "</span></div>" +
      '<div class="sk-thumbs">' + thumbs + "</div></div>" +
      '<div class="sk-detail__body"><div><span class="sk-card__type">' + t.one + " " + o.deal + '</span><h2 class="sk-detail__title">' + o.title + '</h2><div class="sk-meta">' + icon("map-pin", 16) + o.city + "، " + o.district + "</div></div>" +
      '<div class="sk-facts"><div><span>السعر</span><b>' + (o.price ? '<span class="sk-num">' + fmt(o.price) + "</span> ر.س" + (o.per ? " / " + o.per : "") : "عند الاتصال") + "</b></div>" +
      '<div><span>المساحة</span><b><span class="sk-num">' + fmt(o.area) + "</span> م²</b></div>" +
      (o.price && o.area ? "<div><span>" + (o.per ? "الإيجار للمتر" : "سعر المتر") + '</span><b><span class="sk-num">' + fmt(Math.round(o.price / o.area)) + "</span> ر.س</b></div>" : "") +
      '<div><span>الحالة</span><b style="color:var(--success)">متاح</b></div></div>' +
      '<p class="sk-detail__desc">' + o.desc + "</p>" +
      '<ul class="sk-feats">' + o.feats.map(function (f) { return "<li>" + icon("check", 18) + f + "</li>"; }).join("") + "</ul>" +
      '<div class="sk-detail__actions"><button class="sk-btn sk-btn--primary" data-sk-act="interest" data-id="' + o.id + '">' + icon("heart", 18) + "تسجيل اهتمام</button>" +
      '<a class="sk-btn sk-btn--wa sk-btn--icon" style="width:48px;height:48px" href="' + WA + '" aria-label="واتساب">' + icon("whatsapp") + "</a>" +
      '<button class="sk-btn sk-btn--outline sk-btn--icon" style="width:48px;height:48px" data-sk-act="share" aria-label="مشاركة">' + icon("share") + "</button></div></div></div></div>";
  }

  function interestForm(o, opts) {
    o = o || OFFERS[0]; opts = opts || {};
    var t = typeOf(o.type);
    return '<div class="sk-dialog sk-dialog--form' + (opts.static ? " sk-dialog--static" : "") + '" role="dialog" aria-modal="true" aria-label="سجّل اهتمامك"><div class="sk-sheet__grab"></div>' +
      '<div class="sk-dialog__bar"><span></span><button class="sk-btn sk-btn--icon" data-sk-act="close" aria-label="إغلاق">' + icon("close") + "</button></div>" +
      '<form class="sk-form" novalidate data-sk="form"><div class="sk-form__head"><h3>سجّل اهتمامك</h3><p>اترك بياناتك ويتواصل معك مستشار شارك بخصوص هذا العرض.</p></div>' +
      '<div class="sk-form__ref"><span class="sk-mini">' + photo(o.type, o.v) + "</span><div><b>" + o.title + "</b><span>" + t.one + " · " + o.city + "، " + o.district + " · " + (o.price ? '<span class="sk-num">' + fmt(o.price) + "</span> ر.س" : "عند الاتصال") + "</span></div></div>" +
      field("name", "الاسم", "", '<span class="sk-input">' + icon("user") + '<input id="sk-name" name="name" autocomplete="name" placeholder="الاسم الكامل" value="' + (opts.name || "") + '"></span>', "اكتب اسمك من فضلك", opts.errName) +
      field("phone", "رقم الجوال", "", '<span class="sk-input" dir="ltr"><span class="sk-input__pre">+966</span><input id="sk-phone" name="phone" inputmode="tel" autocomplete="tel-national" placeholder="5X XXX XXXX" dir="ltr" style="text-align:left" value="' + (opts.phone || "") + '">' + icon("phone") + "</span>", "أدخل رقم جوال سعودي يبدأ بـ 5 (9 أرقام)", opts.errPhone) +
      field("notes", "ملاحظات", " (اختياري)", '<span class="sk-input sk-input--area">' + icon("note") + '<textarea id="sk-notes" name="notes" rows="3" placeholder="مثال: أفضّل التواصل مساءً، أو أرغب بزيارة العقار"></textarea></span>', "", false) +
      '<button class="sk-btn sk-btn--primary sk-btn--block" type="submit">إرسال الاهتمام' + icon("arrow-left", 18) + "</button>" +
      '<p class="sk-form__note">' + icon("info", 16) + "نتواصل معك خلال أوقات العمل (9 ص – 11 م)، وواتساب متاح 24 ساعة.</p></form>" +
      '<div class="sk-done" data-sk="done" hidden><span class="sk-done__ic">' + icon("check-circle", 32) + "</span><h3>تم استلام اهتمامك</h3><p>شكرًا لك، سيتواصل معك مستشار شارك قريبًا بخصوص «" + o.title + "».</p>" +
      '<a class="sk-btn sk-btn--wa" href="' + WA + '">' + icon("whatsapp", 18) + 'تابع عبر واتساب</a><button class="sk-btn sk-btn--ghost" data-sk-act="close">إغلاق</button></div></div>';
  }
  function field(id, label, small, control, err, isErr) {
    return '<div class="sk-field' + (isErr ? " is-err" : "") + '" data-field="' + id + '"><label for="sk-' + id + '">' + label + (small ? "<small>" + small + "</small>" : "") + "</label>" + control +
      (err ? '<span class="sk-err">' + icon("alert", 14) + err + "</span>" : "") + "</div>";
  }

  function home() {
    return '<div class="sk sk-page" data-sk="page">' + nav() + '<main class="sk-wrap">' + hero() + offersSection() + projectsSection() + servicesSection() + aboutSection() + cta() + "</main>" +
      '<div class="sk-wrap">' + footer() + "</div>" + bottomBar() + '<div class="sk-overlay" data-sk="overlay"></div></div>';
  }

  /* ───────── Behaviour: one delegated listener per root ───────── */
  function openOverlay(root, html, anchor) {
    var ov = root.querySelector('[data-sk="overlay"]');
    if (!ov) return;
    ov.innerHTML = html; ov.classList.add("is-open");
    var d = ov.querySelector(".sk-dialog"), page = root.querySelector('[data-sk="page"]') || root;
    var wide = page.getBoundingClientRect().width >= 1000;
    var y = anchor ? anchor.getBoundingClientRect().top - page.getBoundingClientRect().top : 0;
    if (page.hasAttribute("data-sk-map")) { if (wide) d.style.top = "40px"; else { d.style.top = "auto"; d.style.bottom = "0"; } }
    else if (wide) d.style.top = Math.max(96, y - 140) + "px";
    else d.style.top = Math.max(40, y - 120) + "px";
    var f = d.querySelector("input, button"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeOverlay(root) { var ov = root.querySelector('[data-sk="overlay"]'); if (ov) { ov.classList.remove("is-open"); ov.innerHTML = ""; } }

  function validate(form) {
    var ok = true;
    var name = form.querySelector("#sk-name"), phone = form.querySelector("#sk-phone");
    var nOk = name.value.trim().length >= 2, digits = phone.value.replace(/\D/g, "").replace(/^0/, "");
    var pOk = /^5\d{8}$/.test(digits);
    form.querySelector('[data-field="name"]').classList.toggle("is-err", !nOk);
    form.querySelector('[data-field="phone"]').classList.toggle("is-err", !pOk);
    ok = nOk && pOk;
    return ok;
  }

  function wire(root) {
    root.addEventListener("click", function (e) {
      var el = e.target.closest("[data-sk-act]"); if (!el || !root.contains(el)) { if (e.target.matches && e.target.matches('[data-sk="overlay"]')) closeOverlay(root); return; }
      var act = el.getAttribute("data-sk-act");
      if (act === "menu") { var n = el.closest(".sk-nav"); var open = n.classList.toggle("is-open"); el.setAttribute("aria-expanded", open); el.innerHTML = icon(open ? "close" : "menu"); }
      else if (act === "filter") {
        var type = el.getAttribute("data-type"), sec = el.closest("section") || root;
        sec.querySelectorAll('[data-sk-act="filter"]').forEach(function (c) { c.setAttribute("aria-pressed", c === el); });
        var shown = 0;
        sec.querySelectorAll(".sk-card[data-type]").forEach(function (c) { var on = type === "all" || c.getAttribute("data-type") === type; c.hidden = !on; if (on) shown++; });
        var empty = sec.querySelector('[data-sk="empty"]'); if (empty) empty.hidden = shown > 0;
        var railEl = sec.querySelector(".sk-grid--rail"); if (railEl) railEl.scrollLeft = 0;
      }
      else if (act === "fav") { e.stopPropagation(); el.setAttribute("aria-pressed", el.getAttribute("aria-pressed") !== "true"); }
      else if (act === "detail") { openOverlay(root, offerDetail(offerById(el.getAttribute("data-id"))), el); }
      else if (act === "interest") { openOverlay(root, interestForm(offerById(el.getAttribute("data-id"))), el.closest(".sk-dialog") || el); }
      else if (act === "close") { closeOverlay(root); }
      else if (act === "thumb") {
        var dlg = el.closest(".sk-dialog"), main = dlg.querySelector('[data-sk="main"]'), o = offerById(dlg.getAttribute("data-id"));
        main.querySelector(".sk-photo").outerHTML = photo(o.type, +el.getAttribute("data-v"));
        dlg.querySelectorAll('[data-sk-act="thumb"]').forEach(function (b) { b.setAttribute("aria-current", b === el); });
      }
      else if (act === "share") {
        var shareId = el.getAttribute("data-id") || (el.closest('.sk-dialog') && el.closest('.sk-dialog').getAttribute("data-id")) || '';
        var base = location.origin + location.pathname.replace(/[^/]*$/, '');
        var shareUrl = shareId ? base + 'index.html?offer=' + encodeURIComponent(shareId) : location.href;
        var shareTitle = shareId ? (offerById(shareId) || {}).title || 'عرض عقاري من شارك' : 'شارك العقارية';
        if (navigator.share) {
          navigator.share({ title: shareTitle, url: shareUrl }).catch(function(){});
        } else {
          try { navigator.clipboard.writeText(shareUrl); } catch(x) {}
          var orig = el.innerHTML; el.innerHTML = icon("check"); setTimeout(function(){ el.innerHTML = orig; }, 2000);
        }
      }
    });
    root.addEventListener("submit", function (e) {
      var form = e.target.closest('[data-sk="form"]'); if (!form) return;
      e.preventDefault();
      if (!validate(form)) return;
      form.hidden = true; var done = form.parentNode.querySelector('[data-sk="done"]'); if (done) done.hidden = false;
    });
    root.addEventListener("keydown", function (e) { if (e.key === "Escape") closeOverlay(root); });
  }

  /* ───────── Map: listings and partner projects on an illustrative map of the Kingdom ─────────
     Units: viewBox 1000×800, x = (lon − 34) × 42, y = (32.6 − lat) × 46. Production swaps the base for a real map SDK
     and keeps the pins, clusters, cards and popup as they are. */
  function proj(lon, lat) { return [(lon - 34) * 42, (32.6 - lat) * 46]; }
  var KSA = [[34.95, 29.35], [36.5, 29.5], [37.5, 30.0], [38.0, 30.5], [37.0, 31.5], [39.2, 32.15], [40.4, 31.9], [42.0, 31.1], [44.7, 29.2], [46.5, 29.1], [47.5, 28.55], [48.4, 28.5],
    [48.8, 27.6], [49.6, 26.9], [50.1, 26.25], [50.2, 25.6], [50.8, 24.75], [51.6, 24.25], [52.6, 22.95], [55.2, 22.7], [55.7, 22.0], [55.0, 20.0], [52.0, 19.0], [49.1, 18.6], [48.2, 17.4],
    [47.0, 16.95], [46.3, 17.25], [45.2, 17.4], [44.0, 17.4], [43.3, 17.55], [43.0, 16.7], [42.8, 16.4], [42.6, 16.8], [41.8, 17.9], [41.0, 19.0], [40.0, 20.3], [39.1, 21.5], [38.9, 22.6],
    [38.4, 23.8], [37.4, 24.8], [36.6, 25.8], [35.6, 27.4], [34.9, 28.2], [34.6, 28.1]];
  var KSA_PATH = "M" + KSA.map(function (p) { var q = proj(p[0], p[1]); return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L") + "Z";
  var CITIES = [
    ["الرياض", 46.7, 24.7, 1], ["جدة", 39.2, 21.5, 1], ["مكة المكرمة", 39.83, 21.42], ["المدينة المنورة", 39.61, 24.47, 1], ["الدمام", 50.1, 26.43, 1], ["الخبر", 50.21, 26.22],
    ["بريدة", 43.97, 26.33, 1], ["تبوك", 36.57, 28.38, 1], ["أبها", 42.5, 18.22, 1], ["حائل", 41.69, 27.52, 1], ["جازان", 42.55, 16.89], ["الطائف", 40.42, 21.27], ["الأحساء", 49.59, 25.38],
    ["نجران", 44.13, 17.49], ["ينبع", 38.06, 24.09], ["الجبيل", 49.66, 27.0], ["العلا", 37.92, 26.61], ["سكاكا", 40.2, 29.97], ["عرعر", 41.04, 30.98], ["الباحة", 41.47, 20.01],
    ["حفر الباطن", 45.97, 28.43], ["نيوم", 35.2, 27.95]
  ];
  var MAP_FILTERS = TYPES.concat([{ id: "project", label: "المشاريع", icon: "building" }]);

  function mapItems() {
    return OFFERS.map(function (o) { return { kind: "offer", id: o.id, type: o.type, u: proj(o.lon, o.lat), o: o }; })
      .concat(PROJECTS.map(function (p) { return { kind: "project", id: p.id, type: "project", u: proj(p.lon, p.lat), p: p }; }));
  }
  function shortPrice(n, per) {
    if (!n) return "<span>عند الاتصال</span>";
    var t = n >= 1e6 ? '<span class="sk-num">' + String(+(n / 1e6).toFixed(2)) + "</span> مليون" : '<span class="sk-num">' + Math.round(n / 1000) + "</span> ألف";
    return "<span>" + t + (per ? " / سنة" : "") + "</span>";
  }

  function mapBase() {
    var urban = CITIES.map(function (c) {
      var q = proj(c[1], c[2]), r = c[3] ? 9 : 5;
      return '<circle class="sk-map__urban" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + r + '"/>' +
        (c[3] ? '<circle class="sk-map__road" cx="' + q[0].toFixed(1) + '" cy="' + q[1].toFixed(1) + '" r="' + (r * 0.55).toFixed(1) + '" vector-effect="non-scaling-stroke"/>' : "");
    }).join("");
    var hw = [["الرياض", "الدمام"], ["الرياض", "بريدة"], ["بريدة", "المدينة المنورة"], ["المدينة المنورة", "جدة"], ["جدة", "مكة المكرمة"], ["مكة المكرمة", "الطائف"], ["الطائف", "الرياض"],
      ["الطائف", "أبها"], ["أبها", "جازان"], ["المدينة المنورة", "تبوك"], ["بريدة", "حائل"], ["الدمام", "الأحساء"], ["الأحساء", "الرياض"], ["الدمام", "الجبيل"], ["الجبيل", "حفر الباطن"], ["حائل", "سكاكا"], ["أبها", "نجران"], ["الدمام", "الخبر"]];
    function at(n) { for (var i = 0; i < CITIES.length; i++) if (CITIES[i][0] === n) return proj(CITIES[i][1], CITIES[i][2]); }
    var roads = hw.map(function (h) { var a = at(h[0]), b = at(h[1]); return "M" + a[0].toFixed(1) + " " + a[1].toFixed(1) + " L" + b[0].toFixed(1) + " " + b[1].toFixed(1); }).join(" ");
    return '<svg class="sk-map__base" viewBox="0 0 1000 800" preserveAspectRatio="none" aria-hidden="true"><path class="sk-map__land" d="' + KSA_PATH + '" vector-effect="non-scaling-stroke"/>' +
      '<path class="sk-map__hw" d="' + roads + '" vector-effect="non-scaling-stroke"/>' + urban + "</svg>";
  }

  function mapChips() {
    return '<div class="sk-chips" role="toolbar" aria-label="تصفية الخريطة">' + MAP_FILTERS.map(function (t) {
      return '<button class="sk-chip" data-mact="filter" data-type="' + t.id + '" aria-pressed="' + (t.id === "all") + '">' + icon(t.icon, 18) + t.label + "</button>";
    }).join("") + "</div>";
  }

  /* MapCard — the ad card used on the map. variant: "row" (list & mobile rail) or "pop" (desktop popup above the pin). */
  function mapCard(it, variant) {
    var pop = variant === "pop", img, head, body;
    if (it.kind === "offer") {
      var o = it.o, t = typeOf(o.type);
      img = photo(o.type, o.v);
      head = '<span class="sk-mcard__type">' + icon(t.icon, 14) + t.one + " · " + o.deal + "</span>";
      body = '<h4 class="sk-mcard__title">' + o.title + '</h4><div class="sk-meta">' + icon("map-pin", 14) + o.city + "، " + o.district + "</div>" +
        '<div class="sk-mcard__row">' + money(o.price, o.per) + '<span class="sk-meta">' + icon("area", 14) + '<span class="sk-num">' + fmt(o.area) + "</span> م²</span></div>" +
        '<div class="sk-mcard__act"><button class="sk-btn ' + (pop ? "sk-btn--primary" : "sk-btn--outline") + ' sk-btn--sm" data-sk-act="interest" data-id="' + o.id + '">' + icon("heart", 16) + "تسجيل اهتمام</button>" +
        '<button class="sk-btn sk-btn--outline sk-btn--sm' + (pop ? "" : " sk-btn--icon") + '" data-sk-act="detail" data-id="' + o.id + '" aria-label="التفاصيل">' + (pop ? "التفاصيل" : icon("arrow-left", 16)) + "</button></div>";
    } else {
      var p = it.p, res = p.total - p.avail, pct = Math.round(res / p.total * 100);
      img = photo("project", p.v);
      head = '<span class="sk-mcard__type">' + icon("building", 14) + "مشروع · " + p.partner + "</span>";
      body = '<h4 class="sk-mcard__title">' + p.name + '</h4><div class="sk-meta">' + icon("map-pin", 14) + p.city + "، " + p.district + "</div>" +
        '<div class="sk-mcard__units"><span><b class="sk-num" style="color:var(--success)">' + p.avail + '</b> متاح من <span class="sk-num">' + p.total + '</span></span><span class="sk-num">' + pct + '% محجوز</span></div>' +
        '<div class="sk-progress__bar" style="height:4px"><i style="width:' + pct + '%"></i></div>' +
        '<div class="sk-mcard__row"><span><span class="sk-mcard__from">تبدأ من</span> ' + money(p.from) + '</span></div>' +
        '<div class="sk-mcard__act"><a class="sk-btn ' + (pop ? "sk-btn--primary" : "sk-btn--outline") + ' sk-btn--sm" href="#projects">عرض المشروع' + icon("arrow-left", 16) + "</a></div>";
    }
    return '<article class="sk-mcard' + (pop ? " sk-mcard--pop" : "") + '" data-mid="' + it.id + '" data-mact="select">' +
      '<div class="sk-mcard__img">' + img + (pop ? '<button class="sk-mcard__x" data-mact="unselect" aria-label="إغلاق">' + icon("close", 18) + "</button>" : "") + "</div>" +
      '<div class="sk-mcard__body">' + head + body + "</div></article>";
  }

  function mapPin(it, sel) {
    var label = it.kind === "offer" ? icon(typeOf(it.type).icon, 15) + shortPrice(it.o.price, it.o.per)
      : icon("building", 15) + '<span><span class="sk-num">' + it.p.avail + "</span> متاح</span>";
    return '<button class="sk-pin' + (it.kind === "project" ? " sk-pin--proj" : "") + (sel ? " is-sel" : "") + '" data-mact="pin" data-mid="' + it.id + '" aria-label="' +
      (it.kind === "offer" ? it.o.title : it.p.name) + '"><span class="sk-pin__in">' + label + "</span></button>";
  }
  function mapCluster(n, city, sel) {
    return '<button class="sk-cluster' + (sel ? " is-sel" : "") + '" data-mact="cluster"><b class="sk-num">' + n + "</b><span>" + city + "</span></button>";
  }

  function mapView() {
    return '<div class="sk sk-page sk-mapp" data-sk="page" data-sk-map>' + nav() +
      '<div class="sk-mapp__body"><aside class="sk-maside"><div class="sk-maside__head"><span class="sk-eyebrow">الخريطة</span><h2 class="sk-h1">العروض والمشاريع على الخريطة</h2>' +
      '<p class="sk-maside__count" data-sk="mcount"></p>' + mapChips() + '</div><div class="sk-mlist" data-sk="mlist"></div></aside>' +
      '<div class="sk-map" data-sk="map">' + mapBase() + '<div class="sk-map__layer" data-sk="layer"></div>' +
      '<div class="sk-mtop"><div class="sk-msearch">' + icon("search") + '<input placeholder="ابحث بالمدينة أو الحي" aria-label="بحث">' +
      '<a class="sk-btn sk-btn--icon sk-btn--outline" href="#offers" aria-label="عرض القائمة">' + icon("list") + "</a></div>" + mapChips() + "</div>" +
      '<div class="sk-mctrl"><button data-mact="zin" aria-label="تكبير">' + icon("plus") + '</button><button data-mact="zout" aria-label="تصغير">' + icon("minus") + '</button><button data-mact="fit" aria-label="كل المملكة">' + icon("locate") + "</button></div>" +
      '<div class="sk-mlegend"><span><i class="sk-mlegend__offer"></i>عرض عقاري</span><span><i class="sk-mlegend__proj"></i>مشروع شريك</span><span><i class="sk-mlegend__cl"></i>مجموعة — اضغط للتكبير</span></div>' +
      '<div class="sk-mbottom"><div class="sk-mrail" data-sk="mrail"></div>' + bottomBar("map") + "</div></div></div>" +
      '<div class="sk-overlay" data-sk="overlay"></div></div>';
  }

  function initMap(root) {
    var map = root.querySelector('[data-sk="map"]'), svg = map.querySelector(".sk-map__base"), layer = root.querySelector('[data-sk="layer"]');
    var rail = root.querySelector('[data-sk="mrail"]'), list = root.querySelector('[data-sk="mlist"]'), count = root.querySelector('[data-sk="mcount"]');
    var ALL = mapItems(), st = { filter: "all", sel: null, z: 1, ox: 0, oy: 0, groups: [] };
    function wide() { return root.getBoundingClientRect().width >= 1000; }
    function items() { return ALL.filter(function (it) { return st.filter === "all" || it.type === st.filter; }); }
    function byId(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; }
    function insets() { return wide() ? { t: 60, b: 60, l: 60, r: 60 } : { t: 132, b: 268, l: 24, r: 24 }; }
    function view() { var r = map.getBoundingClientRect(); return { w: r.width, h: r.height }; }
    function scr(u) { return [u[0] * st.z + st.ox, u[1] * st.z + st.oy]; }
    function fitBox(x0, y0, x1, y1, maxZ) {
      var v = view(), n = insets(), aw = v.w - n.l - n.r, ah = v.h - n.t - n.b;
      var bw = Math.max(x1 - x0, 1), bh = Math.max(y1 - y0, 1);
      st.z = Math.max(0.25, Math.min(maxZ || 14, aw / bw, ah / bh));
      st.ox = n.l + aw / 2 - (x0 + x1) / 2 * st.z; st.oy = n.t + ah / 2 - (y0 + y1) / 2 * st.z;
    }
    function fitKSA() { fitBox(20, 20, 925, 765); }
    function fitItems(arr, maxZ) {
      var xs = arr.map(function (a) { return a.u[0]; }), ys = arr.map(function (a) { return a.u[1]; });
      var pad = 6; fitBox(Math.min.apply(0, xs) - pad, Math.min.apply(0, ys) - pad, Math.max.apply(0, xs) + pad, Math.max.apply(0, ys) + pad, maxZ);
    }
    function zoomAt(f, sx, sy) {
      var v = view(); sx = sx == null ? v.w / 2 : sx; sy = sy == null ? v.h / 2 : sy;
      var nz = Math.max(0.25, Math.min(14, st.z * f)); f = nz / st.z;
      st.ox = sx - (sx - st.ox) * f; st.oy = sy - (sy - st.oy) * f; st.z = nz; render();
    }
    function cluster(arr) {
      var pts = arr.map(function (it) { return { it: it, s: scr(it.u) }; }), groups = [], used = {};
      pts.forEach(function (p, i) {
        if (used[i]) return; var g = [p]; used[i] = 1;
        pts.forEach(function (q, j) { if (!used[j] && Math.abs(q.s[0] - p.s[0]) < 100 && Math.abs(q.s[1] - p.s[1]) < 60) { g.push(q); used[j] = 1; } });
        groups.push(g);
      });
      return groups;
    }
    function cityOf(it) { return it.kind === "offer" ? it.o.city : it.p.city; }
    function render() {
      svg.style.left = st.ox + "px"; svg.style.top = st.oy + "px"; svg.style.width = 1000 * st.z + "px"; svg.style.height = 800 * st.z + "px";
      var groups = cluster(items()), html = "", occupied = [];
      st.groups = groups;
      groups.forEach(function (g) { var s = g.length > 1 ? avg(g) : g[0].s; occupied.push(s); });
      CITIES.forEach(function (c) {
        var s = scr(proj(c[1], c[2])), near = occupied.some(function (o) { return Math.abs(o[0] - s[0]) < 60 && Math.abs(o[1] - s[1]) < 46; });
        if (near || (!c[3] && st.z < 1.4)) return;
        html += '<span class="sk-mlabel" style="left:' + s[0].toFixed(1) + "px;top:" + s[1].toFixed(1) + 'px">' + c[0] + "</span>";
      });
      var popHtml = "";
      groups.forEach(function (g, gi) {
        if (g.length > 1) {
          var s = avg(g), has = g.some(function (p) { return p.it.id === st.sel; });
          html += '<span class="sk-cluster-wrap" data-g="' + gi + '" style="left:' + s[0].toFixed(1) + "px;top:" + s[1].toFixed(1) + 'px">' + mapCluster(g.length, cityOf(g[0].it), has) + "</span>";
        } else {
          var p = g[0], sel = p.it.id === st.sel;
          html += '<span class="sk-pin-wrap' + (sel ? " is-sel" : "") + '" style="left:' + p.s[0].toFixed(1) + "px;top:" + p.s[1].toFixed(1) + 'px">' + mapPin(p.it, sel) + "</span>";
          if (sel && wide()) popHtml = '<div class="sk-mpop' + (p.s[1] < 420 ? " is-below" : "") + '" style="left:' + clampX(p.s[0]) + "px;top:" + p.s[1].toFixed(1) + 'px">' + mapCard(p.it, "pop") + "</div>";
        }
      });
      layer.innerHTML = html + popHtml;
    }
    function clampX(x) { var v = view(); return Math.max(170, Math.min(v.w - 170, x)).toFixed(1); }
    function avg(g) { var x = 0, y = 0; g.forEach(function (p) { x += p.s[0]; y += p.s[1]; }); return [x / g.length, y / g.length]; }
    function renderLists() {
      var arr = items(), html = arr.map(function (it) { return mapCard(it, "row"); }).join("");
      rail.innerHTML = html; list.innerHTML = html || '<div class="sk-empty">لا توجد نتائج في هذا التصنيف</div>';
      var o = arr.filter(function (a) { return a.kind === "offer"; }).length, p = arr.length - o;
      count.innerHTML = '<span class="sk-num">' + o + "</span> عروض · " + '<span class="sk-num">' + p + "</span> مشاريع";
      root.querySelectorAll('[data-mact="filter"]').forEach(function (c) { c.setAttribute("aria-pressed", c.getAttribute("data-type") === st.filter); });
      markCards();
    }
    function markCards() { root.querySelectorAll(".sk-mrail .sk-mcard, .sk-mlist .sk-mcard").forEach(function (c) { c.classList.toggle("is-sel", c.getAttribute("data-mid") === st.sel); }); }
    function groupOf(id) { for (var i = 0; i < st.groups.length; i++) for (var j = 0; j < st.groups[i].length; j++) if (st.groups[i][j].it.id === id) return st.groups[i]; }
    function splitOpen(members) {
      fitItems(members, 9); render();
      for (var k = 0; k < 8 && st.z < 14; k++) {
        var sub = null;
        members.forEach(function (m) { var gg = groupOf(m.id); if (!sub && gg && gg.length > 1) sub = gg; });
        if (!sub) break;
        var c = avg(sub), v = view(), n = insets();
        st.ox += n.l + (v.w - n.l - n.r) / 2 - c[0]; st.oy += n.t + (v.h - n.t - n.b) / 2 - c[1]; render();
        c = avg(st.groups.filter(function (gg) { return gg.indexOf(sub[0]) >= 0; })[0] || sub);
        zoomAt(1.4, n.l + (v.w - n.l - n.r) / 2, n.t + (v.h - n.t - n.b) / 2);
      }
      render();
    }
    function ensureVisible(id) {
      var g = groupOf(id), it = byId(id);
      if (g && g.length > 1) splitOpen(g.map(function (p) { return p.it; }));
      var s = scr(it.u), v = view(), n = insets();
      if (s[0] < n.l || s[0] > v.w - n.r || s[1] < n.t + 40 || s[1] > v.h - n.b) { var a = v.w - n.l - n.r, b = v.h - n.t - n.b; st.ox += n.l + a / 2 - s[0]; st.oy += n.t + b / 2 + (wide() ? 120 : 20) - s[1]; }
    }
    function select(id, from, keepView) {
      st.sel = id;
      if (id && !keepView) { render(); ensureVisible(id); }
      render(); markCards();
      if (!id) return;
      if (from !== "rail" && !wide()) { var c = rail.querySelector('[data-mid="' + id + '"]'); if (c) { var rr = rail.getBoundingClientRect(), cr = c.getBoundingClientRect(); lockRail = true; rail.scrollBy({ left: cr.left + cr.width / 2 - (rr.left + rr.width / 2), behavior: "smooth" }); setTimeout(function () { lockRail = false; }, 500); } }
      if (from !== "list" && wide()) { var l = list.querySelector('[data-mid="' + id + '"]'); if (l) list.scrollTop += l.getBoundingClientRect().top - list.getBoundingClientRect().top - 12; }
    }
    var lockRail = false, railT;
    rail.addEventListener("scroll", function () {
      if (lockRail) return; clearTimeout(railT);
      railT = setTimeout(function () {
        var rr = rail.getBoundingClientRect(), mid = rr.left + rr.width / 2, best = null, bd = 1e9;
        rail.querySelectorAll(".sk-mcard").forEach(function (c) { var r = c.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = c; } });
        if (best && best.getAttribute("data-mid") !== st.sel) select(best.getAttribute("data-mid"), "rail");
      }, 140);
    });
    root.addEventListener("click", function (e) {
      var el = e.target.closest("[data-mact]"); if (!el || !root.contains(el)) return;
      if (e.target.closest("[data-sk-act]") && el.getAttribute("data-mact") === "select") return; /* card buttons open dialogs */
      var a = el.getAttribute("data-mact");
      if (a === "filter") { st.filter = el.getAttribute("data-type"); var arr = items(); st.sel = wide() ? null : (arr[0] && arr[0].id); if (arr.length && st.filter !== "all") fitItems(arr, 7); else fitKSA(); renderLists(); render(); if (!wide()) rail.scrollLeft = 0; }
      else if (a === "pin") select(el.getAttribute("data-mid"), "map", true);
      else if (a === "cluster") { var g = st.groups[+el.parentNode.getAttribute("data-g")]; splitOpen(g.map(function (p) { return p.it; })); }
      else if (a === "select") select(el.getAttribute("data-mid"), el.closest(".sk-mlist") ? "list" : "rail");
      else if (a === "unselect") select(null);
      else if (a === "zin") zoomAt(1.5); else if (a === "zout") zoomAt(1 / 1.5); else if (a === "fit") { fitKSA(); render(); }
    });
    var drag = null;
    map.addEventListener("pointerdown", function (e) { if (e.target.closest("button, a, input, .sk-mcard, .sk-mtop, .sk-mbottom, .sk-mpop")) return; drag = { x: e.clientX, y: e.clientY, ox: st.ox, oy: st.oy }; map.classList.add("is-drag"); });
    window.addEventListener("pointermove", function (e) { if (!drag) return; st.ox = drag.ox + e.clientX - drag.x; st.oy = drag.oy + e.clientY - drag.y; render(); });
    window.addEventListener("pointerup", function () { drag = null; map.classList.remove("is-drag"); });
    map.addEventListener("dblclick", function (e) { if (e.target.closest("button, a, input, .sk-mcard")) return; var r = map.getBoundingClientRect(); zoomAt(1.8, e.clientX - r.left, e.clientY - r.top); });
    fitKSA(); renderLists();
    if (wide()) select("SH-1033", "init", true); else { st.sel = items()[0].id; render(); markCards(); }
    return st;
  }

  function mount(el, html) { el.innerHTML = html; wire(el); var m = el.querySelector("[data-sk-map]"); if (m) initMap(m); return el; }

  window.Sharek = {
    icon: icon, iconNames: Object.keys(ICONS), logo: logo, photo: photo,
    data: { types: TYPES, offers: OFFERS, projects: PROJECTS, services: SERVICES, steps: STEPS, values: VALUES },
    nav: nav, hero: hero, chips: chips, offerCard: offerCard, offersSection: offersSection,
    projectCard: projectCard, projectsSection: projectsSection, serviceCard: serviceCard, processSteps: processSteps,
    servicesSection: servicesSection, valueCard: valueCard, aboutSection: aboutSection, cta: cta, footer: footer,
    bottomBar: bottomBar, mapView: mapView, mapCard: mapCard, mapPin: mapPin, mapCluster: mapCluster, mapItems: mapItems, initMap: initMap, logoSrc: LOGO, offerDetail: offerDetail, interestForm: interestForm, home: home, wire: wire, mount: mount
  };
})();
