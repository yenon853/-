/* Contact forms: e-mail (FormSubmit) + Netlify Forms (storage). WhatsApp is the last resort. */
(function(){
  var MAIL='https://formsubmit.co/ajax/yinonzan@gmail.com';
  [].forEach.call(document.querySelectorAll('form.js-lead'),function(f){
    var msg=f.querySelector('.cform-msg'),btn=f.querySelector('button[type=submit]');
    f.addEventListener('submit',function(e){
      e.preventDefault();if(!f.reportValidity())return;
      var d=new FormData(f);if(d.get('bot-field'))return;
      var name=d.get('name').trim(),contact=d.get('contact').trim(),need=(d.get('need')||'').trim(),course=d.get('service')==='course';
      btn.disabled=true;msg.className='cform-msg';msg.textContent='שולח…';
      var mail={_subject:(course?'פנייה על הקורס: ':'פנייה חדשה מהאתר: ')+name,_template:'table','שם':name,'לחזרה':contact,'הודעה':need||'(ללא הודעה)','נושא':course?'העתיד בגיל שלנו':'כללי'};
      if(/^\S+@\S+\.\S+$/.test(contact))mail.email=contact;
      var jobs=[
        fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(d).toString()}).then(function(r){if(!r.ok)throw 0;}),
        fetch(MAIL,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(mail)}).then(function(r){return r.json()}).then(function(j){if(String(j.success)!=='true')throw 0;})
      ],done=false,fail=0;
      jobs.forEach(function(j){j.then(function(){
        if(done)return;done=true;f.reset();btn.disabled=false;msg.className='cform-msg ok';
        msg.textContent=course?'תודה! אכתוב לכם כשתיפתח קבוצה.':'תודה! הפרטים התקבלו, ואחזור אליכם בהקדם.';
      },function(){
        if(++fail<jobs.length)return;btn.disabled=false;msg.textContent='לא הצלחתי לשלוח מכאן. ';
        var a=document.createElement('a');a.target='_blank';a.rel='noopener';a.textContent='לשליחת הפרטים בוואטסאפ';
        a.href='https://wa.me/972542314371?text='+encodeURIComponent('שלום ינון, פונה דרך האתר.\nשם: '+name+'\nלחזרה: '+contact+'\n'+need);msg.appendChild(a);
      });});
    });
  });
})();
