const STORAGE_KEY = 'shakti_garage_bookings_v1';
const GARAGE_PHONE = '917779991828';
// Paste your Google Apps Script Web App URL below to auto-save bookings to Google Sheets
const GOOGLE_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxZs8D22IxU-b_V0djVmMIyLQzU9q035ll4xivFqGijcB0shKevX9PgFQejJMgktenVQw/exec';
const GALLERY_SHEET_URL = 'https://script.google.com/macros/s/AKfycbxBcHtuu5G9eU4IcSAsqQqeQ93ePOWcJKSnvyHgoJrQRbgj9XOzs7MEyOl7fSbQqswadw/exec';

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');
const installBtn = document.getElementById('installBtn');
const pwaStatus = document.getElementById('pwaStatus');
const yearEl = document.getElementById('year');

const estVehicle = document.getElementById('estVehicle');
const estService = document.getElementById('estService');
const estMode = document.getElementById('estMode');
const estPrice = document.getElementById('estPrice');
const estTime = document.getElementById('estTime');
const applyEstimateBtn = document.getElementById('applyEstimateBtn');

const bookingForm = document.getElementById('bookingForm');
const vehType = document.getElementById('vehType');
const svcType = document.getElementById('svcType');
const svcMode = document.getElementById('svcMode');
const svcDate = document.getElementById('svcDate');
const siteLocationGroup = document.getElementById('siteLocationGroup');
const siteAddress = document.getElementById('siteAddress');
const gpsBtn = document.getElementById('gpsBtn');
const gpsLink = document.getElementById('gpsLink');
const gpsStatus = document.getElementById('gpsStatus');
const langToggle = document.getElementById('langToggle');
const themeToggle = document.getElementById('themeToggle');
const bookingsContainer = document.getElementById('bookingsContainer');
const toast = document.getElementById('toast');

yearEl.textContent = new Date().getFullYear();
svcDate.valueAsDate = new Date();

// Mobile menu
menuToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => navLinks.classList.remove('open'));
});

// Toast helper
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 3200);
}

// Price & Time Estimator
const ESTIMATE_TABLE = {
  jcb: {
    wash: { min: 1000, max: 1800, time: '1 – 1.5 Hours' },
    general: { min: 2500, max: 4500, time: '2 – 4 Hours' },
    repair: { min: 3500, max: 12000, time: '3 – 8 Hours' }
  },
  car: {
    wash: { min: 350, max: 700, time: '45 Mins' },
    general: { min: 1500, max: 3500, time: '2 – 3 Hours' },
    repair: { min: 2000, max: 8000, time: '3 – 6 Hours' }
  },
  tractor: {
    wash: { min: 500, max: 900, time: '1 Hour' },
    general: { min: 1800, max: 3800, time: '2 – 3 Hours' },
    repair: { min: 2500, max: 9000, time: '3 – 7 Hours' }
  },
  bike: {
    wash: { min: 100, max: 200, time: '20 Mins' },
    general: { min: 450, max: 900, time: '1 Hour' },
    repair: { min: 600, max: 2500, time: '1.5 – 3 Hours' }
  }
};

function updateEstimate() {
  const v = estVehicle.value;
  const s = estService.value;
  const m = estMode.value;
  const base = ESTIMATE_TABLE[v][s];
  const onsiteExtra = m === 'onsite' ? 400 : 0;

  estPrice.textContent = `₹${(base.min + onsiteExtra).toLocaleString('en-IN')} – ₹${(base.max + onsiteExtra).toLocaleString('en-IN')}`;
  estTime.textContent = m === 'onsite' ? `${base.time} (+30m travel)` : base.time;
}

[estVehicle, estService, estMode].forEach((el) => el.addEventListener('change', updateEstimate));
updateEstimate();

applyEstimateBtn.addEventListener('click', () => {
  const vehMap = {
    jcb: 'JCB / Heavy Machine',
    car: 'Car / SUV',
    tractor: 'Tractor / Pickup',
    bike: 'Bike / Scooter'
  };
  const svcMap = {
    wash: 'Foam Car / Vehicle Wash',
    general: 'General Servicing',
    repair: 'JCB Hydraulic / Engine Repair'
  };
  vehType.value = vehMap[estVehicle.value];
  svcType.value = svcMap[estService.value];
  svcMode.value = estMode.value === 'onsite' ? 'On-Site Service' : 'Garage Visit';
  toggleSiteAddress();
  document.getElementById('book').scrollIntoView({ behavior: 'smooth' });
  showToast('Estimate details form mein fill ho gayi!');
});

// Mode cards quick-select
document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    svcMode.value = btn.getAttribute('data-mode');
    toggleSiteAddress();
  });
});

function toggleSiteAddress() {
  const isOnsite = svcMode.value === 'On-Site Service';
  siteAddress.required = isOnsite;
  siteLocationGroup.style.opacity = isOnsite ? '1' : '0.7';
}

svcMode.addEventListener('change', toggleSiteAddress);
toggleSiteAddress();

// Bookings storage
function getBookings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveBookings(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function renderBookings() {
  const list = getBookings();
  if (list.length === 0) {
    bookingsContainer.innerHTML = '<p style="color: var(--muted);">Abhi koi booking nahi hai. Upar form bhar kar apni pehli booking karein!</p>';
    return;
  }

  bookingsContainer.innerHTML = list
    .map((b) => {
      const waText = encodeURIComponent(
        `Namaste Maa Chhinmastike Garage!\nBooking ID: ${b.id}\nName: ${b.name}\nPhone: ${b.phone}\nVehicle: ${b.vehicle}\nService: ${b.service}\nMode: ${b.mode}\nDate: ${b.date}${b.address ? `\nSite Address: ${b.address}` : ''}${b.gps ? `\nLive GPS: ${b.gps}` : ''}${b.notes ? `\nNotes: ${b.notes}` : ''}`
      );
      return `
        <article class="booking-item">
          <div class="booking-item-head">
            <span class="booking-id">#${b.id}</span>
            <span class="badge ${b.mode === 'On-Site Service' ? 'badge-green' : 'badge-amber'}">${b.mode}</span>
          </div>
          <strong>${b.vehicle} — ${b.service}</strong>
          <p style="font-size: 0.88rem; color: var(--muted);">
            👤 ${b.name} (${b.phone})<br/>
            📅 ${b.date}${b.address ? `<br/>📍 ${b.address}` : ''}${b.gps ? `<br/>🗺️ <a href="${b.gps}" target="_blank" rel="noopener" style="color: var(--blue);">Open GPS Location</a>` : ''}
          </p>
          <div class="booking-actions">
            <a class="btn btn-primary btn-sm" href="https://wa.me/${GARAGE_PHONE}?text=${waText}" target="_blank" rel="noopener">WhatsApp Bhejein</a>
            <button class="btn btn-secondary btn-sm" type="button" onclick="deleteBooking('${b.id}')">Remove</button>
          </div>
        </article>
      `;
    })
    .join('');
}

window.deleteBooking = function (id) {
  const updated = getBookings().filter((b) => b.id !== id);
  saveBookings(updated);
  renderBookings();
  showToast('Booking remove kar di gayi.');
};

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const booking = {
    id: 'SG-' + Math.floor(1000 + Math.random() * 9000),
    name: document.getElementById('custName').value.trim(),
    phone: document.getElementById('custPhone').value.trim(),
    vehicle: vehType.value,
    service: svcType.value,
    mode: svcMode.value,
    date: svcDate.value,
    address: siteAddress.value.trim(),
    gps: gpsLink.value.trim(),
    notes: document.getElementById('issueNotes').value.trim()
  };

  const list = getBookings();
  list.unshift(booking);
  saveBookings(list);
  renderBookings();

  // Auto-save to Google Sheets (if URL is configured)
  if (GOOGLE_SHEET_URL) {
    fetch(GOOGLE_SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: JSON.stringify(booking)
    }).catch(() => {});
  }

  bookingForm.reset();
  gpsLink.value = '';
  gpsStatus.textContent = '';
  svcDate.valueAsDate = new Date();
  toggleSiteAddress();
  showToast(`Booking ${booking.id} confirm ho gayi!`);
  document.getElementById('bookings-list').scrollIntoView({ behavior: 'smooth' });
});

renderBookings();

// PWA Service Worker & Install Prompt
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('./sw.js')
      .then(() => {
        pwaStatus.textContent = 'PWA Ready • Works Offline';
      })
      .catch(() => {
        pwaStatus.textContent = 'Offline cache unavailable';
      });
  });
}

let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

// 1-Click GPS Live Location
gpsBtn.addEventListener('click', () => {
  if (!navigator.geolocation) {
    showToast('Aapke browser mein GPS support nahi hai.');
    return;
  }
  gpsBtn.disabled = true;
  gpsBtn.textContent = '📍 Locating...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const { latitude, longitude } = pos.coords;
      const mapUrl = `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
      gpsLink.value = mapUrl;
      if (!siteAddress.value.trim()) {
        siteAddress.value = `Live GPS (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`;
      }
      gpsStatus.textContent = '✓ Live GPS location attach ho gayi!';
      gpsBtn.disabled = false;
      gpsBtn.textContent = '📍 Location Attached';
      showToast('Live GPS location add ho gayi!');
    },
    () => {
      gpsBtn.disabled = false;
      gpsBtn.textContent = '📍 Use My Current Location';
      showToast('Location permission allow karein ya address type karein.');
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
});

// Hindi / Hinglish Language Toggle
const I18N = {
  en: {
    nav_services: 'Services',
    nav_modes: 'Garage vs On-Site',
    nav_gallery: 'Gallery & Reviews',
    nav_estimate: 'Estimate',
    nav_book: 'Book Now',
    nav_my_bookings: 'My Bookings',
    btn_call: 'Call Now',
    hero_title: 'JCB Repair, Car Wash & <span class="highlight">On-Site Service</span> — Ek Hi Jagah!',
    hero_desc: 'Chahe aap <strong>Garage aake</strong> apni gaadi banwayein ya <strong>Site par mechanic</strong> bulayein — Maa Chhinmastike Garage aapko JCB, Tractor, Car aur Commercial vehicles ke liye fast aur bharosemand service deta hai.',
    btn_book_now: 'Book Service Now',
    btn_estimate: 'Check Price Estimate',
    stat_exp: 'JCB & Auto Experience',
    stat_dispatch: 'On-Site Dispatch',
    stat_parts: 'Genuine Spare Parts',
    quick_highlights: 'Quick Service Highlights',
    eyebrow_services: 'Hamari Services',
    services_title: 'Complete Repair & Washing Solutions',
    services_sub: 'Har tarah ki heavy machinery aur personal vehicles ke liye ek hi bharosemand garage.',
    modes_title: 'Garage Aayein Ya Site Par Bulayein',
    modes_sub: 'Aapki suvidha ke hisaab se dono options available hain.',
    eyebrow_gallery: 'Our Work & Trust',
    gallery_title: 'Before / After Gallery & Reviews',
    gallery_sub: 'Dekhiye hamare kaam ki quality aur khush customers ke reviews.',
    est_title: 'Service Price & Time Estimator',
    est_sub: 'Apni gaadi aur service select karein aur turant andaza (estimate) dekhein.',
    btn_apply_est: 'Book With This Selection',
    book_title: 'Apni Service Book Karein',
    book_sub: 'Form bharein — aapki booking turant save ho jayegi aur aap 1-click mein WhatsApp par bhi details bhej sakte hain.',
    btn_confirm: 'Confirm Booking',
    my_bookings_title: 'My Recent Bookings',
    my_bookings_sub: 'Aapki sabhi bookings yahan device par save rehti hain (bina internet ke bhi dekh sakte hain).'
  },
  hi: {
    nav_services: 'सेवाएं',
    nav_modes: 'गैराज / ऑन-साइट',
    nav_gallery: 'गैलरी और रिव्यू',
    nav_estimate: 'अनुमानित खर्च',
    nav_book: 'बुक करें',
    nav_my_bookings: 'मेरी बुकिंग',
    btn_call: 'कॉल करें',
    hero_title: 'JCB रिपेयर, कार वॉश और <span class="highlight">ऑन-साइट सर्विस</span> — एक ही जगह!',
    hero_desc: 'चाहे आप <strong>गैराज आकर</strong> अपनी गाड़ी बनवाएं या <strong>साइट पर मैकेनिक</strong> बुलाएं — माँ छिन्नमस्तिके गैराज आपको JCB, ट्रैक्टर और कार के लिए तेज़ और भरोसेमंद सेवा देता है।',
    btn_book_now: 'अभी बुक करें',
    btn_estimate: 'खर्च का अनुमान देखें',
    stat_exp: 'सालों का अनुभव',
    stat_dispatch: 'ऑन-साइट वैन',
    stat_parts: 'असली स्पेयर पार्ट्स',
    quick_highlights: 'मुख्य सेवाएं',
    eyebrow_services: 'हमारी सेवाएं',
    services_title: 'रिपेयरिंग और वॉशिंग की पूरी सुविधा',
    services_sub: 'हर तरह की हैवी मशीनरी और गाड़ियों के लिए एक ही भरोसेमंद गैराज।',
    modes_title: 'गैराज आएं या साइट पर बुलाएं',
    modes_sub: 'आपकी सुविधा के अनुसार दोनों विकल्प उपलब्ध हैं।',
    eyebrow_gallery: 'हमारा काम और विश्वास',
    gallery_title: 'बिफोर / आफ्टर गैलरी और ग्राहक रिव्यू',
    gallery_sub: 'देखिए हमारे काम की क्वालिटी और खुश ग्राहकों की राय।',
    est_title: 'सर्विस खर्च और समय का अनुमान',
    est_sub: 'अपनी गाड़ी और सर्विस चुनें और तुरंत अनुमानित खर्च देखें।',
    btn_apply_est: 'इसी के साथ बुक करें',
    book_title: 'अपनी सर्विस बुक करें',
    book_sub: 'फॉर्म भरें — आपकी बुकिंग तुरंत सेव हो जाएगी और आप 1-क्लिक में व्हाट्सएप पर भेज सकते हैं।',
    btn_confirm: 'बुकिंग कन्फर्म करें',
    my_bookings_title: 'मेरी हाल की बुकिंग',
    my_bookings_sub: 'आपकी सभी बुकिंग यहाँ डिवाइस पर सेव रहती हैं (बिना इंटरनेट के भी देख सकते हैं)।'
  }
};

let currentLang = localStorage.getItem('maa_chhinmastike_lang') || 'en';
function applyLang(lang) {
  currentLang = lang;
  localStorage.setItem('maa_chhinmastike_lang', lang);
  const dict = I18N[lang];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (dict[key]) el.innerHTML = dict[key];
  });
  langToggle.textContent = lang === 'en' ? '🌐 हिं / EN' : '🌐 EN / हिं';
}

langToggle.addEventListener('click', () => {
  applyLang(currentLang === 'en' ? 'hi' : 'en');
});
applyLang(currentLang);

// Dark / Light Mode Toggle
let currentTheme = localStorage.getItem('maa_chhinmastike_theme') || 'dark';
function applyTheme(theme) {
  currentTheme = theme;
  localStorage.setItem('maa_chhinmastike_theme', theme);
  document.body.classList.toggle('light-mode', theme === 'light');
  themeToggle.textContent = theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
}

themeToggle.addEventListener('click', () => {
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
});
applyTheme(currentTheme);

// Floating WhatsApp & Call Slide-Out
const floatingActions = document.getElementById('floatingActions');
const floatToggle = document.getElementById('floatToggle');
if (floatingActions && floatToggle) {
  floatToggle.addEventListener('click', () => {
    const isOpen = floatingActions.classList.toggle('open');
    floatToggle.textContent = isOpen ? '▶' : '◀';
  });
}
const reviewsGrid = document.querySelector('.reviews-grid');
if (reviewsGrid) {
  let slideIdx = 0;
  setInterval(() => {
    if (window.innerWidth > 560) return;
    const cards = reviewsGrid.querySelectorAll('.review-card');
    if (cards.length < 2) return;
    slideIdx = (slideIdx + 1) % cards.length;
    reviewsGrid.scrollTo({
      left: cards[slideIdx].offsetLeft - reviewsGrid.offsetLeft,
      behavior: 'smooth'
    });
  }, 3500);
}

// Customer Reviews (Google Sheets + Local)
const reviewForm = document.getElementById('reviewForm');
function appendReviewCard(r) {
  if (!reviewsGrid) return;
  const stars = '★'.repeat(Math.min(5, Math.max(1, Number(r.stars) || 5)));
  const card = document.createElement('article');
  card.className = 'review-card';
  card.innerHTML = `<div class="stars">${stars}</div><p>"${r.text}"</p><strong>— ${r.name} (${r.role || 'Customer'})</strong>`;
  reviewsGrid.prepend(card);
}

if (reviewsGrid && GOOGLE_SHEET_URL) {
  fetch(`${GOOGLE_SHEET_URL}?type=reviews`)
    .then((res) => res.json())
    .then((data) => {
      (data.reviews || []).forEach(appendReviewCard);
    })
    .catch(() => {});
}

if (reviewForm) {
  reviewForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const rev = {
      action: 'addReview',
      name: document.getElementById('revName').value.trim(),
      role: document.getElementById('revRole').value.trim() || 'Customer',
      stars: document.getElementById('revStars').value,
      text: document.getElementById('revText').value.trim()
    };
    appendReviewCard(rev);
    reviewForm.reset();
    showToast('Aapka review add ho gaya! Shukriya!');
    if (GOOGLE_SHEET_URL) {
      fetch(GOOGLE_SHEET_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify(rev)
      }).catch(() => {});
    }
  });
}

// Live Gallery Photos from Google Sheet
const photoGalleryGrid = document.querySelector('.photo-gallery-grid');
if (photoGalleryGrid && GALLERY_SHEET_URL) {
  fetch(GALLERY_SHEET_URL)
    .then((res) => res.json())
    .then((data) => {
      (data.photos || []).forEach((p) => {
        let imgSrc = p.url || '';
        const idMatch = imgSrc.match(/[?&]id=([^&]+)/);
        if (idMatch) {
          imgSrc = `https://drive.google.com/thumbnail?id=${idMatch[1]}&sz=w1000`;
        }
        const fig = document.createElement('figure');
        fig.className = 'photo-card';
        fig.innerHTML = `
          <div class="photo-frame">
            <img src="${imgSrc}" alt="${p.title}" loading="lazy" referrerpolicy="no-referrer" />
            <span class="photo-badge amber">${p.badge || 'Garage'}</span>
          </div>
          <figcaption>
            <strong>${p.title}</strong>
            <span>Maa Chhinmastike Garage</span>
          </figcaption>
        `;
        photoGalleryGrid.prepend(fig);
      });
    })
    .catch(() => {});
}
