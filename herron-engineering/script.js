function validateDraftForm(form, hints) {
 const fields = Object.keys(hints).map(name => form.elements.namedItem(name));
 const active = new Map();
 const summary = form.querySelector('[data-validation-summary]');
 const fieldMessage = (field) => {
  const [missing, invalid = missing] = hints[field.name];
  if (field.validity.badInput) return invalid;
  if (field.required && !field.value.trim()) return missing;
  return field.validity.valid ? '' : invalid;
 };
 const render = (field, message) => {
  const current = active.get(field);
  const id = form.id + '-' + field.name + '-error';
  if (!message) {
   if (!current) return;
   current.remove();
   active.delete(field);
   field.removeAttribute('aria-invalid');
   const descriptions = (field.getAttribute('aria-describedby') || '').split(/\s+/).filter(item => item && item !== id);
   if (descriptions.length) field.setAttribute('aria-describedby', descriptions.join(' '));
   else field.removeAttribute('aria-describedby');
   return;
  }
  const error = current || document.createElement('span');
  error.id = id;
  error.className = 'draft-field-error';
  error.textContent = message;
  if (!current) {
   field.insertAdjacentElement('afterend', error);
   const describedBy = field.getAttribute('aria-describedby');
   field.setAttribute('aria-describedby', describedBy ? describedBy + ' ' + id : id);
   active.set(field, error);
  }
  field.setAttribute('aria-invalid', 'true');
 };
 form.addEventListener('input', ({target}) => {
  if (!active.has(target)) return;
  render(target, fieldMessage(target));
  if (!active.size) summary.hidden = true;
 });
 form.querySelector('button[type="submit"]').disabled = false;
 return () => {
  for (const field of fields) render(field, fieldMessage(field));
  summary.hidden = !active.size;
  if (active.size) active.keys().next().value.focus();
  return !active.size;
 };
}
const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('#navigation');
toggle?.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav?.classList.contains('open')){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');toggle.focus()}});
const form=document.querySelector('.enquiry-form');
if(form){
 const interest=new URLSearchParams(location.search).get('service');
 if(interest&&[...form.elements.service.options].some(o=>o.value===interest))form.elements.service.value=interest;
 let draft='';
 const canPrepare = validateDraftForm(form, {
  name: ['Enter your name.'],
  email: ['Enter your email address.', 'Enter an email address like name@example.com.'],
  message: ['Tell us briefly what you need.'],
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if (!canPrepare()) { form.querySelector('.draft').hidden = true; return; }
  const data=new FormData(form);const service=form.elements.service.selectedOptions[0].textContent;
  draft=`Hello,\n\nI would like to discuss ${service.toLowerCase()}.\n\n${String(data.get('message')).trim()}\n\nName: ${String(data.get('name')).trim()}\nEmail: ${String(data.get('email')).trim()}\n\nThank you.`;
  const panel=form.querySelector('.draft');panel.querySelector('pre').textContent=draft;panel.hidden=false;
  const email=panel.querySelector('.email-draft');if(email)email.href=`mailto:${form.dataset.email}?subject=${encodeURIComponent('Enquiry: '+service)}&body=${encodeURIComponent(draft)}`;
  panel.querySelector('.copy-status').textContent='';panel.focus();panel.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});
 });
 form.querySelector('.copy').addEventListener('click',async()=>{const status=form.querySelector('.copy-status');try{await navigator.clipboard.writeText(draft);status.textContent='Message copied. You can paste it into your email.'}catch{status.textContent='Please select the message above and copy it manually.'}});
}
const filterGroup=document.querySelector('.filters');
if(filterGroup){
 const noun=document.querySelector('.dealer-list')?'dealer':'photograph';
 const cards=[...document.querySelectorAll('.project-card')];
 filterGroup.addEventListener('click',event=>{
  const button=event.target.closest('button[data-filter]');if(!button)return;
  const value=button.dataset.filter;let count=0;
  for(const card of cards){card.hidden=value!=='all'&&card.dataset.category!==value;if(!card.hidden)count++;}
  for(const control of filterGroup.querySelectorAll('button'))control.setAttribute('aria-pressed',String(control===button));
  document.querySelector('.filter-status').textContent=`${count} ${noun}${count===1?'':'s'}${value==='all'?'':' · '+value}`;
 });
}
