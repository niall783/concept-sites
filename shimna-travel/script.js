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
const toggle = document.querySelector('.menu-toggle');
const navigation = document.getElementById('navigation');
toggle.addEventListener('click', () => {
 const open = toggle.getAttribute('aria-expanded') !== 'true';
 toggle.setAttribute('aria-expanded', String(open)); navigation.classList.toggle('open', open);
});
navigation.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
 toggle.setAttribute('aria-expanded', 'false'); navigation.classList.remove('open');
}));
document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => {
 document.getElementById('service').value = a.dataset.service;
}));
const today = new Date();
const localDate = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
document.getElementById('date').min = localDate;
let enquiry = '';
const journeyForm = document.getElementById('journey-form');
const canPrepare = validateDraftForm(journeyForm, {
 pickup: ['Enter a pickup location.'],
 destination: ['Enter your destination.'],
 date: ['Choose a travel date.', 'Choose today or a later date.'],
 time: ['Choose a pickup time.', 'Enter a valid pickup time.'],
 passengers: ['Enter the number of passengers.', 'Enter a whole number between 1 and 99.'],
 name: ['Enter your name.'],
});
journeyForm.addEventListener('submit', event => {
 event.preventDefault();
 if (!canPrepare()) { document.getElementById('email-result').hidden = true; return; }
 const data = new FormData(event.target);
 enquiry = `Hello Shimna Travel,\n\nI'd like to enquire about the following journey:\n\nService: ${data.get('service')}\nPickup: ${data.get('pickup')}\nDestination: ${data.get('destination')}\nDate: ${data.get('date')}\nTime: ${data.get('time')}\nPassengers: ${data.get('passengers')}\nName: ${data.get('name')}\nAdditional details: ${data.get('notes') || 'None'}\n\nPlease confirm availability and a quote. Thank you.`;
 document.getElementById('email-link').href = `mailto:info@shimnatravel.co.uk?subject=${encodeURIComponent('Journey enquiry: '+data.get('service'))}&body=${encodeURIComponent(enquiry)}`;
 document.getElementById('email-result').hidden = false;
 document.getElementById('copy-status').textContent = '';
 document.getElementById('email-result').scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
document.getElementById('copy-enquiry').addEventListener('click', async () => {
 try { await navigator.clipboard.writeText(enquiry); document.getElementById('copy-status').textContent = 'Enquiry copied.'; }
 catch { document.getElementById('copy-status').textContent = 'Copy unavailable. Use the email draft link, or call the team.'; }
});
document.getElementById('journey-form').addEventListener('input', () => {
 document.getElementById('email-result').hidden = true;
});
