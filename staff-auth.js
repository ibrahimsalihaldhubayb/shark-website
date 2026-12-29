/* ══════════════════════════════════════════════
   StaffAuth — دخول الموظفين عبر Firebase Authentication
   • كل موظف له حساب في Firebase، ورقمه (uid) محفوظ في سجله employees/{username}
   • قواعد قاعدة البيانات (firestore.rules) تتحقق من هذا الرقم والصلاحيات
   • الحسابات القديمة تنتقل تلقائياً عند أول دخول بكلمة المرور الصحيحة
   ══════════════════════════════════════════════ */
(function(){
  var DOMAIN='@staff.sharekre.sa', SESSION='shark_auth_uid';
  var OFF=['auth/operation-not-allowed','auth/configuration-not-found','auth/admin-restricted-operation'];
  var WRONG=['auth/invalid-credential','auth/invalid-login-credentials','auth/user-not-found','auth/wrong-password','auth/internal-error'];

  function auth(app){ return window.firebase&&firebase.auth?firebase.auth(app):null; }
  function db(){ return firebase.firestore(); }
  function isOff(e){ return OFF.indexOf(e&&e.code)>-1; }
  function denied(e){ return !!e&&(e.code==='permission-denied'||e.code==='firestore/permission-denied'); }
  function fail(text){ var e=new Error(text); e.shown=true; return e; }
  function explain(e){
    if(e.shown) return e.message;
    return {'auth/too-many-requests':'محاولات كثيرة — انتظر دقائق ثم أعد المحاولة','auth/weak-password':'كلمة المرور يجب أن تكون 6 أحرف على الأقل'}[e.code]||'تعذّر الاتصال بالخادم — تحقق من الإنترنت';
  }
  /* الإيميل الداخلي للموظف. يتغير فقط إذا عيّن المدير كلمة مرور جديدة */
  async function emailFor(username){
    try{ var d=await db().collection('config').doc('login-'+username).get(); if(d.exists&&d.data().email) return d.data().email; }catch(e){}
    return username.toLowerCase()+DOMAIN;
  }
  async function create(a,username,pass){
    var cred;
    try{ cred=await a.createUserWithEmailAndPassword(username.toLowerCase()+DOMAIN,pass); }
    catch(e){
      if(e.code!=='auth/email-already-in-use') throw e;
      cred=await a.createUserWithEmailAndPassword(username.toLowerCase()+'.'+Date.now().toString(36)+DOMAIN,pass);
    }
    await cred.user.updateProfile({displayName:username}); /* تقرأه القواعد لمعرفة سجل الموظف */
    return cred.user;
  }
  function saveEmail(username,email){ return db().collection('config').doc('login-'+username).set({email:email}); }

  /**
   * يرجع: {emp} دخول بالحساب الجديد، أو {legacy:true, enabled} ليتحقق النظام القديم.
   */
  async function login(username,pass){
    var a=auth(); if(!a) return {legacy:true,enabled:false};
    try{
      await a.setPersistence(firebase.auth.Auth.Persistence.SESSION);
      await a.signInWithEmailAndPassword(await emailFor(username),pass);
    }catch(e){
      if(isOff(e)) return {legacy:true,enabled:false};
      if(WRONG.indexOf(e.code)>-1) return {legacy:true,enabled:true};
      throw e;
    }
    var user=a.currentUser, emp=null;
    try{ var d=await db().collection('employees').doc(user.displayName||username).get(); if(d.exists) emp=Object.assign({},d.data(),{username:d.id}); }
    catch(e){ if(!denied(e)){ await a.signOut(); throw e; } }
    if(!emp||emp.uid!==user.uid||emp.username!==username){ await a.signOut(); return {legacy:true,enabled:true}; }
    sessionStorage.setItem(SESSION,user.uid);
    return {emp:emp};
  }
  /* ينقل موظفاً تحققنا من كلمته القديمة. يعدّل emp، والحفظ على المستدعي */
  async function migrate(emp,pass){
    var user=await create(auth(),emp.username,pass);
    await saveEmail(emp.username,user.email);
    await user.getIdToken(true);
    emp.uid=user.uid; delete emp.passHash; delete emp.password;
    sessionStorage.setItem(SESSION,user.uid);
  }
  /* المدير يعيّن كلمة مرور لموظف: حساب جديد يحل محل القديم. يرجع false إذا كانت الخدمة غير مفعّلة */
  async function assign(emp,pass){
    if(!auth()) return false;
    var app=firebase.apps.filter(function(x){ return x.name==='staff-create'; })[0]||firebase.initializeApp(firebase.app().options,'staff-create');
    var a=auth(app);
    try{
      await a.setPersistence(firebase.auth.Auth.Persistence.NONE);
      var user=await create(a,emp.username,pass);
      await saveEmail(emp.username,user.email);
      emp.uid=user.uid; delete emp.passHash; delete emp.password;
      return true;
    }catch(e){ if(isOff(e)) return false; throw e; }
    finally{ a.signOut().catch(function(){}); }
  }
  async function changeOwn(oldPass,newPass){
    var u=auth()&&auth().currentUser; if(!u) throw fail('سجّل الخروج ثم ادخل من جديد وأعد المحاولة');
    try{ await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,oldPass)); }
    catch(e){ if(WRONG.indexOf(e.code)>-1) throw fail('كلمة المرور الحالية غير صحيحة'); throw e; }
    await u.updatePassword(newPass);
  }
  /* عند تحديث الصفحة: ينتظر استعادة الجلسة قبل قراءة البيانات */
  function restore(){
    var uid=sessionStorage.getItem(SESSION); if(!uid) return Promise.resolve(true);
    var a=auth(); if(!a) return Promise.resolve(false);
    return new Promise(function(res){ var off=a.onAuthStateChanged(function(u){ off(); res(!!u&&u.uid===uid); }); });
  }
  async function logout(){ sessionStorage.removeItem(SESSION); try{ if(auth()) await auth().signOut(); }catch(e){} }

  window.StaffAuth={login:login,migrate:migrate,assign:assign,changeOwn:changeOwn,restore:restore,logout:logout,explain:explain,denied:denied,
    active:function(){ return !!sessionStorage.getItem(SESSION); }};
})();
