/* "Try it now": builds a ready-to-paste AI request. Runs only in the browser, nothing is sent. */
(function(){
  var $=function(i){return document.getElementById(i)};if(!$('tryText'))return;
  var W=[
   {n:'צוות הוראה',i:'chalkboard-teacher',me:'אני מורה בבית ספר בישראל.',next:['services/sadnat-ai-lemorim.html','רוצים לעשות את זה עם כל הצוות? כך נראית סדנה'],t:[
    {n:'מערך שיעור',ask:'באיזה נושא וכיתה?',d:'חלקי הדיבור, כיתה ט',need:'בנו לי מערך שיעור של 45 דקות בנושא: {x}.',how:'חלקו לפתיחה, תרגול וסיכום, עם זמן לכל חלק ומשימה אחת שבה התלמידים יוצרים משהו.',chk:'סמנו כל עובדה שכדאי שאבדוק לפני השיעור.'},
    {n:'משוב לתלמיד',ask:'על איזו עבודה?',d:'פסקת טיעון שחסר בה נימוק',need:'עזרו לי לנסח משוב על: {x}.',how:'שלושה משפטים בגובה העיניים: מה עובד, מה חסר, ומה הצעד הבא.',chk:'אל תתנו ציון, ואל תכתבו את התיקון במקום התלמיד.'},
    {n:'תרגול בשלוש רמות',ask:'באיזה נושא?',d:'אחוזים, כיתה ז',need:'כתבו תרגול בשלוש רמות קושי בנושא: {x}.',how:'ארבע שאלות בכל רמה, ודף תשובות נפרד בסוף.',chk:'פתרו כל שאלה בעצמכם וודאו שהתשובה נכונה.'},
    {n:'הודעה להורים',ask:'על מה ההודעה?',d:'טיול שנתי ביום חמישי',need:'נסחו הודעה קצרה להורים על: {x}.',how:'עד שש שורות, חמות וברורות, עם מה צריך להביא ועד מתי לאשר.',chk:'אם חסר לכם פרט, שאלו אותי ואל תמציאו.'}]},
   {n:'הנהלה וריכוז',i:'buildings',me:'אני בצוות ההנהלה של בית ספר בישראל.',next:['services/livui-batei-sefer.html','רוצים תהליך לכל בית הספר? כך נראה ליווי'],t:[
    {n:'תוכנית הטמעה',ask:'של מה?',d:'שימוש בבינה מלאכותית בחדר המורים',need:'הציעו תוכנית הטמעה לשלושה חודשים של: {x}.',how:'טבלה עם צעד אחד לכל שבועיים, מי אחראי ואיך נדע שזה עובד.',chk:'ציינו מה עלול להיתקע ומה עושים אז.'},
    {n:'סיכום ישיבה',ask:'על מה הייתה הישיבה?',d:'היערכות למחצית ב',need:'סכמו את הישיבה בנושא: {x}. אדביק את הרשימות שלי מיד אחרי ההודעה הזו.',how:'החלטות, משימות עם אחראי ותאריך, ושאלות פתוחות. עד עמוד אחד.',chk:'אל תוסיפו החלטות שלא מופיעות ברשימות.'},
    {n:'נוהל ברור',ask:'נוהל בנושא?',d:'שימוש של תלמידים ב־AI בעבודות',need:'כתבו טיוטת נוהל בנושא: {x}.',how:'עמוד אחד: מה מותר, מה אסור, ודוגמה אחת לכל סעיף.',chk:'סמנו כל סעיף שדורש בדיקה מול הנחיות משרד החינוך.'}]},
   {n:'אזרחים ותיקים',i:'hand-heart',me:'אני בפנסיה, בתחילת הדרך עם AI בטלפון.',next:['course.html','רוצים ללמוד את זה צעד אחר צעד? זה הקורס'],t:[
    {n:'ברכה לנכדים',ask:'למי ולאיזה אירוע?',d:'הנכדה שמתחילה כיתה א',need:'כתבו ברכה מסבתא או מסבא עבור: {x}.',how:'חמש שורות חמות ופשוטות, עם קצת הומור.',chk:'שאלו אותי קודם שאלה אחת, כדי שהברכה תהיה אישית.'},
    {n:'מכתב רשמי',ask:'למי ועל מה?',d:'בקשה לתיקון תאורה ברחוב, לעירייה',need:'נסחו מכתב רשמי בנושא: {x}.',how:'קצר, מנומס וברור, עם בקשה אחת בסוף.',chk:'השאירו מקום ריק לפרטים שלי, ואל תמציאו מספרים.'},
    {n:'תוכנית לטיול',ask:'לאן ועם מי?',d:'יום בירושלים עם שני נכדים',need:'תכננו לי טיול: {x}.',how:'שלוש תחנות, מעט הליכה, ומקום לשבת ולאכול באמצע.',chk:'הזכירו לי מה לבדוק מראש: שעות פתיחה, נגישות וחניה.'},
    {n:'הודעה חשודה',ask:'מה היה בהודעה?',d:'הודעה מ״הדואר״ שמבקשת לשלם על חבילה',need:'עזרו לי להבין אם זו הונאה: {x}.',how:'הסבירו במילים פשוטות מה חשוד, ומה כדאי לעשות עכשיו.',chk:'הזכירו לי לא ללחוץ על קישורים ולא למסור פרטי אשראי.'}]}
  ],w=0,t=0,inp=$('tryAbout'),msg=$('tryMsg'),base=msg.textContent;
  function parts(){var k=W[w].t[t];return [W[w].me,k.need.replace('{x}',inp.value.trim()||k.d),k.how,k.chk];}
  function text(){return parts().join('\n');}
  function out(){var b=$('tryText');b.textContent='';parts().forEach(function(p,i){var e=document.createElement('p');e.className='k'+(i+1);e.textContent=p;b.appendChild(e);});msg.textContent=base;}
  function btns(box,list,cur,cb,icon){box.textContent='';list.forEach(function(o,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',i===cur);
    if(icon){var c=document.createElement('i');c.className='ph-duotone ph-'+o.i;c.setAttribute('aria-hidden','true');b.appendChild(c);}
    b.appendChild(document.createTextNode(o.n));b.addEventListener('click',function(){[].forEach.call(box.children,function(x){x.setAttribute('aria-pressed',x===b)});cb(i);});box.appendChild(b);});}
  function pickT(i){t=i;inp.value='';inp.placeholder='למשל: '+W[w].t[t].d;$('tryAsk').textContent=W[w].t[t].ask;out();}
  function pickW(i){w=i;btns($('tryWhat'),W[w].t,0,pickT);var n=$('tryNext');n.href=W[w].next[0];n.textContent=W[w].next[1]+' ←';pickT(0);}
  function copy(){var s=text();function old(){var a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var ok=document.execCommand('copy');a.remove();if(!ok)throw 0;}
    var p=navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(s).catch(old):new Promise(function(r){old();r()});
    p.then(function(){msg.textContent='הועתק. עכשיו מדביקים בצ׳אט ושולחים.'},function(){msg.textContent='ההעתקה נחסמה. סמנו את הטקסט והעתיקו ידנית.'});}
  btns($('tryWho'),W,0,pickW,true);pickW(0);inp.addEventListener('input',out);$('tryCopy').addEventListener('click',copy);$('tryOpen').addEventListener('click',copy);
})();
