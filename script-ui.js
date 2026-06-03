/* ================================================================
   script-ui.js — UI Logic
   Birthday Invitation — Nathan's 4th
   Handles: hero car animation, scroll reveal, RSVP form UI
================================================================ */


/* ────────────────────────────────────────────────────────────────
   1. HERO CAR — continuous loop, nothing to initialise
──────────────────────────────────────────────────────────────── */


/* ────────────────────────────────────────────────────────────────
   2. SCROLL REVEAL
   Any element with class .reveal becomes visible when in viewport
──────────────────────────────────────────────────────────────── */
(function () {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealEls.forEach(el => observer.observe(el));
})();


/* ────────────────────────────────────────────────────────────────
   3. RSVP FORM UI
──────────────────────────────────────────────────────────────── */

/* Track selected attendance value */
let attendValue = null;

/* Attend toggle buttons */
document.querySelectorAll('.attend-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    attendValue = btn.dataset.val;

    document.querySelectorAll('.attend-btn').forEach(b => {
      b.classList.remove('active-yes', 'active-no');
    });

    btn.classList.add(attendValue === 'yes' ? 'active-yes' : 'active-no');

    // Hide guest count if declining
    const guestsGroup = document.getElementById('guests-group');
    if (guestsGroup) {
      guestsGroup.style.display = attendValue === 'no' ? 'none' : '';
    }

    // Clear attend error
    const err = document.getElementById('attend-error');
    if (err) err.classList.add('hidden');
  });
});

/* Guest counter stepper */
function adjustGuests(delta) {
  const input = document.getElementById('rsvp-guests');
  if (!input) return;
  const current = parseInt(input.value, 10) || 1;
  const next    = Math.max(1, Math.min(10, current + delta));
  input.value   = next;

  // Button state
  document.getElementById('btn-minus') && (
    document.getElementById('btn-minus').disabled = next <= 1
  );
  document.getElementById('btn-plus') && (
    document.getElementById('btn-plus').disabled = next >= 10
  );
}
window.adjustGuests = adjustGuests;

/* Expose attendValue for script.js */
window.getAttending = () => attendValue;


/* ────────────────────────────────────────────────────────────────
   4. LOCATION — CALENDAR & MAPS
──────────────────────────────────────────────────────────────── */

/* Event details — update these when real details change */
const EVENT = {
  title    : "Youssef's 4th Birthday Party!",
  location : 'The Supra Raceway, 123 Main Avenue, Montclair',
  start    : '20260725T130000',   // July 25 2026, 1:00 PM
  end      : '20260725T160000',   // ends 4:00 PM (adjust if needed)
  details  : "Join us to celebrate Youssef's 4th birthday party! 🏎️"
};

/* Toggle the calendar dropdown */
function showCalMenu(e) {
  e.stopPropagation();
  const menu = document.getElementById('cal-menu');
  const btn  = e.currentTarget;
  const open = !menu.classList.contains('hidden');

  menu.classList.toggle('hidden', open);
  btn.classList.toggle('open', !open);
}
window.showCalMenu = showCalMenu;

/* Close dropdown when clicking outside */
document.addEventListener('click', () => {
  const menu = document.getElementById('cal-menu');
  const btn  = document.querySelector('.btn-cal');
  if (menu) menu.classList.add('hidden');
  if (btn)  btn.classList.remove('open');
});

/* Google Calendar */
function openGoogleCal() {
  const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text='     + encodeURIComponent(EVENT.title)
    + '&dates='    + EVENT.start + '/' + EVENT.end
    + '&details='  + encodeURIComponent(EVENT.details)
    + '&location=' + encodeURIComponent(EVENT.location);
  window.open(url, '_blank', 'noopener');
  document.getElementById('cal-menu').classList.add('hidden');
}
window.openGoogleCal = openGoogleCal;

/* Apple Calendar / Outlook — download .ics file */
function downloadICS() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Birthday Invitation//EN',
    'BEGIN:VEVENT',
    'DTSTART:'   + EVENT.start,
    'DTEND:'     + EVENT.end,
    'SUMMARY:'   + EVENT.title,
    'LOCATION:'  + EVENT.location,
    'DESCRIPTION:' + EVENT.details,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'youssef-birthday.ics';
  a.click();
  URL.revokeObjectURL(url);
  document.getElementById('cal-menu').classList.add('hidden');
}
window.downloadICS = downloadICS;
