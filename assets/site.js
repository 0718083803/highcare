// Highcare 24 Hour Medical Centre concept. Nothing on these pages sends, dials or stores anything.
const TOAST_MS = 3500;
const ROUTE = [
  'Start on Main Street, coming from Jabavu Drive.',
  'Pass 63rd Street. Keep going.',
  'Pass 64th Street. Yours is next.',
  'Turn right into 65th Street. Highcare is number 342.',
];

const $ = (id) => document.getElementById(id);
const chosen = (name) => document.querySelector(`input[name="${name}"]:checked`).value;

function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('is-on');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('toast').classList.remove('is-on'), TOAST_MS);
}

function setUpViewer() {
  $('light').addEventListener('click', () => {
    const lit = $('light').getAttribute('aria-checked') !== 'true';
    $('light').setAttribute('aria-checked', String(lit));
    $('viewer').classList.toggle('is-dark', !lit);
    $('lit-title').hidden = !lit;
    $('dark-title').hidden = lit;
  });
}

function setUpStreets() {
  $('next').addEventListener('click', () => {
    const step = (Number($('road').dataset.step) + 1) % ROUTE.length;
    $('road').dataset.step = step;
    $('step-text').textContent = ROUTE[step];
    $('next').textContent = step === ROUTE.length - 1 ? 'Start again' : 'Next street';
  });
}

function harareToday() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Harare', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}

function dateError(value) {
  if (!value) return 'Please choose a day.';
  if (value < harareToday()) return 'That day has passed. Please choose another.';
  return '';
}

function thingsToBring() {
  const letter = chosen('kind') === 'X-ray' && chosen('letter') === 'yes' ? ['Doctor’s letter'] : [];
  const payment = { PSMAS: ['PSMAS card'], 'Bank card': ['Bank card'], 'Not sure': [] }[chosen('pay')];
  return [...letter, ...payment].join(', ') || 'Ask the clinic';
}

function updateRequest() {
  const day = $('date').value;
  $('letter').hidden = chosen('kind') !== 'X-ray';
  $('l-kind').textContent = chosen('kind');
  $('l-pay').textContent = chosen('pay');
  $('l-bring').textContent = thingsToBring();
  $('l-day').textContent = dateError(day)
    ? 'Choose a day'
    : new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
  // Typing 2027 passes through the years 0002, 0020 and 0202, so wait for all four digits before judging the day.
  if (day >= '1000') $('date-error').textContent = dateError(day);
}

function setUpRequest() {
  // The "Ask to see a doctor" link arrives with Doctor already chosen.
  if (new URLSearchParams(location.search).get('for') === 'doctor') document.querySelector('input[value="Doctor"]').checked = true;
  $('date').min = harareToday();
  $('request').addEventListener('input', updateRequest);
  $('request').addEventListener('submit', (event) => {
    event.preventDefault();
    const error = dateError($('date').value);
    $('date-error').textContent = error;
    if (error) $('date').focus();
    toast(error ? 'Demo only. Nothing was sent. Please choose a day first.' : 'Demo only. Nothing was sent. On the finished site, the clinic gets this request.');
  });
  updateRequest();
}

function setUpDemoButtons() {
  const messages = {
    call: 'Demo only. No call was made. On the finished site, this rings the clinic.',
    whatsapp: 'Demo only. Nothing was sent. On the finished site, this opens WhatsApp.',
  };
  document.querySelectorAll('[data-demo]').forEach((button) => {
    button.addEventListener('click', () => toast(messages[button.dataset.demo]));
  });
}

// One script serves all three pages, so each part starts only where its section exists.
setUpDemoButtons();
if ($('viewer')) setUpViewer();
if ($('road')) setUpStreets();
if ($('request')) setUpRequest();
