const ideaForm = document.querySelector('#community-idea-form');
const ideaStatus = document.querySelector('#idea-status');
const ideaLink = document.querySelector('#idea-link');
ideaLink.addEventListener('input', () => ideaLink.setCustomValidity(''));
ideaForm.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = event.submitter || ideaForm.querySelector('button[type="submit"]');
  if (submit.disabled) return;
  const data = new FormData(ideaForm);
  const row = {
    kind: data.get('kind'),
    submitter_name: data.get('submitter_name').trim(),
    submitter_email: data.get('submitter_email').trim(),
    title: data.get('title').trim(),
    content: data.get('content').trim(),
    link: data.get('link').trim() || null,
  };
  ideaStatus.classList.remove('err');
  if (!row.submitter_name || !row.title || !row.content) {
    ideaStatus.textContent = 'נא למלא שם, כותרת ותוכן כדי שנוכל לקרוא את ההצעה.';
    ideaStatus.classList.add('err');
    return;
  }
  if (row.link && !/^https?:\/\//i.test(row.link)) {
    ideaLink.setCustomValidity('אפשר להוסיף קישור שמתחיל ב־https:// או http://.');
    ideaLink.reportValidity();
    return;
  }
  submit.disabled = true;
  ideaStatus.textContent = 'שולחים את ההצעה…';
  try {
    if (data.get('website')) { ideaForm.reset(); ideaStatus.textContent = 'תודה על השיתוף! ההצעה הגיעה אלינו.'; return; }
    const body = new URLSearchParams({ 'form-name': 'community-ideas' });
    for (const [field, value] of Object.entries(row)) if (value !== null) body.set(field, String(value));
    const response = await fetch('/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error('Submission failed');
    ideaForm.reset();
    ideaStatus.textContent = 'תודה על השיתוף! ההצעה הגיעה אלינו.';
  } catch {
    ideaStatus.classList.add('err');
    ideaStatus.textContent = 'לא קיבלנו אישור שההצעה נשמרה. התוכן עדיין בטופס.';
  } finally {
    submit.disabled = false;
  }
});

