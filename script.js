/* ================================================================
   script.js — Firebase RSVP Submit
   Birthday Invitation — youssef's 4th
   Event ID in Firestore: 'youssef-birthday'

   Depends on:
     - firebase-app-compat.js       (loaded before this file)
     - firebase-firestore-compat.js (loaded before this file)
     - script-ui.js                 (loaded before this file)
       → window.getAttending()
================================================================ */


/* ────────────────────────────────────────────────────────────────
   1. FIREBASE CONFIG
──────────────────────────────────────────────────────────────── */
const firebaseConfig = {
  apiKey:            "AIzaSyDlLSsLTWMGJZMCktTuCmnT9W5PWobZVVA",
  authDomain:        "digital-invitations-c63dc.firebaseapp.com",
  projectId:         "digital-invitations-c63dc",
  storageBucket:     "digital-invitations-c63dc.firebasestorage.app",
  messagingSenderId: "823339122434",
  appId:             "1:823339122434:web:4757dde339cd2b61c78c1b"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

const EVENT_ID = 'youssef-birthday';


/* ────────────────────────────────────────────────────────────────
   2. RSVP SUBMIT
   Flow:
     A → Validate name + attendance selection
     B → Write response doc  →  events/{EVENT_ID}/responses/{autoId}
     C → Increment stats doc →  events/{EVENT_ID}/stats/summary
     D → Show success message
──────────────────────────────────────────────────────────────── */
async function submitRSVP() {

  // ── A: Validate ──
  const name     = document.getElementById('rsvp-name').value.trim();
  const nameErr  = document.getElementById('name-error');
  const attending = window.getAttending ? window.getAttending() : null;
  const attendErr = document.getElementById('attend-error');

  let valid = true;

  if (!name) {
    nameErr && nameErr.classList.remove('hidden');
    document.getElementById('rsvp-name').classList.add('error');
    valid = false;
  } else {
    nameErr && nameErr.classList.add('hidden');
    document.getElementById('rsvp-name').classList.remove('error');
  }

  if (!attending) {
    attendErr && attendErr.classList.remove('hidden');
    valid = false;
  } else {
    attendErr && attendErr.classList.add('hidden');
  }

  if (!valid) return;

  const message = document.getElementById('rsvp-msg').value.trim();
  const guests  = parseInt(document.getElementById('rsvp-guests')?.value, 10) || 1;
  const submitBtn = document.getElementById('submit-btn');

  submitBtn.disabled = true;
  submitBtn.querySelector('.submit-label').textContent = 'Sending...';

  try {

    // ── B: Write response doc ──
    await db
      .collection('events')
      .doc(EVENT_ID)
      .collection('responses')
      .add({
        name      : name,
        attending : attending,
        guests    : attending === 'yes' ? guests : 0,
        message   : message || '',
        timestamp : firebase.firestore.FieldValue.serverTimestamp()
      });

    // ── C: Update stats doc ──
    await db
      .collection('events')
      .doc(EVENT_ID)
      .collection('stats')
      .doc('summary')
      .set({
        total       : firebase.firestore.FieldValue.increment(1),
        attending   : firebase.firestore.FieldValue.increment(attending === 'yes' ? 1 : 0),
        declining   : firebase.firestore.FieldValue.increment(attending === 'no'  ? 1 : 0),
        totalGuests : firebase.firestore.FieldValue.increment(attending === 'yes' ? guests : 0)
      }, { merge: true });

    // ── D: Show success ──
    document.getElementById('rsvp-form-content').classList.add('hidden');
    const success = document.getElementById('rsvp-success');
    success.classList.remove('hidden');
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });

  } catch (err) {
    console.error('RSVP error:', err);
    submitBtn.disabled = false;
    submitBtn.querySelector('.submit-label').textContent = 'SEND MY RSVP';
    alert('Something went wrong. Please try again.');
  }
}

window.submitRSVP = submitRSVP;
