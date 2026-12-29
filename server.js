require('dotenv').config();

const crypto = require('crypto');
const path = require('path');
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');
const { z } = require('zod');

/* ============================================================================
   0. ENVIRONMENT & FAIL-CLOSED STARTUP CHECK (#04 & #13)
   ============================================================================ */
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const SESSION_SECRET = process.env.SESSION_SECRET || (IS_PROD ? null : crypto.randomBytes(64).toString('hex'));
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const WEBHOOK_SECRET = process.env.PAYMENT_WEBHOOK_SECRET || '';

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  console.error('FATAL: SESSION_SECRET must be set to a strong random string (32+ chars).');
  process.exit(1);
}
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('FATAL: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in Environment Variables.');
  process.exit(1);
}

// Server-only Supabase client (bypasses RLS safely — NEVER sent to browser)
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false, autoRefreshToken: false }
});

const BUCKET_PENDING = 'review-pending';   // Private bucket
const BUCKET_APPROVED = 'review-approved'; // Public bucket

/* ============================================================================
   1. OPTIONAL SMTP MAILER FOR CONFIRMATION EMAILS
   ============================================================================ */
let mailer = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  mailer = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

function normalizeIndianWhatsApp(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 10) return '91' + digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
}

function buildBookingWhatsAppText(booking) {
  return [
    `✨ *saimahartistry — Booking Confirmed*`,
    ``,
    `Hi ${booking.customerName}, your Bengaluru session slot is locked!`,
    `• *Service:* ${booking.serviceLabel}`,
    `• *Date:* ${booking.eventDate}`,
    `• *Time Slot:* ${booking.timeWindow} IST`,
    `• *Area:* ${booking.location}`,
    `• *Total:* ₹${Number(booking.totalInr || 0).toLocaleString('en-IN')}`,
    ``,
    `We look forward to styling you! — *saimahartistry, Bengaluru*`
  ].join('\n');
}

async function sendClientWhatsAppConfirmation(booking) {
  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  const to = normalizeIndianWhatsApp(booking.phone);
  const bodyText = buildBookingWhatsAppText(booking);

  if (!token || !phoneNumberId || !to) {
    console.log(`[WhatsApp queued - set WHATSAPP_TOKEN & WHATSAPP_PHONE_NUMBER_ID] To: +${to}`);
    return { sent: false, reason: 'not_configured' };
  }

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { preview_url: false, body: bodyText }
      })
    });
    const payload = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.error('WhatsApp Cloud API error:', res.status, JSON.stringify(payload));
      return { sent: false, reason: 'api_error' };
    }
    console.log(`WhatsApp confirmation sent automatically to +${to}`);
    return { sent: true };
  } catch (err) {
    console.error('WhatsApp send failed:', err.message);
    return { sent: false, reason: 'network_error' };
  }
}

async function sendOwnerPushNotification(title, message) {
  const topic = process.env.NTFY_TOPIC?.trim();
  if (!topic) return;
  try {
    await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
      method: 'POST',
      headers: {
        'Title': title,
        'Priority': 'high',
        'Tags': 'sparkles,calendar'
      },
      body: message
    });
  } catch (err) {
    console.error('Owner push failed:', err.message);
  }
}

async function sendBookingConfirmationEmail(booking) {
  const slotLabel = (ALLOWED_SLOTS[booking.timeSlot] ? `${ALLOWED_SLOTS[booking.timeSlot]} IST` : booking.timeSlot);

  if (!mailer) {
    console.log(`[Email queued - configure SMTP] To: ${booking.email} | ${booking.eventDate} (${slotLabel})`);
    return;
  }
  try {
    await mailer.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: booking.email,
      subject: `saimahartistry — Booking Confirmed (${booking.eventDate})`,
      text: [
        `Hi ${booking.customerName},`,
        '',
        `Your exclusive session with saimahartistry is locked:`,
        `• Service: ${booking.serviceLabel}`,
        `• Date: ${booking.eventDate}`,
        `• Time Window: ${slotLabel}`,
        `• Location: ${booking.location}`,
        `• Phone: ${booking.phone}`,
        `• Booking ID: ${booking.bookingId}`,
        '',
        `Saimah will reach out shortly to finalize your look details.`,
        `— saimahartistry, Bengaluru`
      ].join('\n')
    });
  } catch (err) {
    console.error('Confirmation email failed:', err.message);
  }
}

/* ============================================================================
   2. AUTHORITATIVE CATALOG & BENGALURU GEO-FENCE
   ============================================================================ */
const SERVICE_CATALOG = Object.freeze({
  bridal: { label: 'Bridal Couture Makeup & Hair', priceInr: 25000 },
  engagement: { label: 'Engagement Soft Glam', priceInr: 15000 },
  party: { label: 'Party / Reception Glam', priceInr: 8500 },
  hairstyle: { label: 'Editorial Hairstyle Only', priceInr: 5500 },
  trial: { label: 'Bridal Trial Consultation', priceInr: 4000 }
});

const HOURLY_SLOTS = Object.freeze([
  { key: '10:00', label: '10:00 AM', hour: 10, session: 'morning' },
  { key: '11:00', label: '11:00 AM', hour: 11, session: 'morning' },
  { key: '12:00', label: '12:00 PM', hour: 12, session: 'morning' },
  { key: '13:00', label: '1:00 PM',  hour: 13, session: 'morning' },
  { key: '14:00', label: '2:00 PM',  hour: 14, session: 'morning' },
  { key: '15:00', label: '3:00 PM',  hour: 15, session: 'morning' },
  { key: '17:00', label: '5:00 PM',  hour: 17, session: 'evening' },
  { key: '18:00', label: '6:00 PM',  hour: 18, session: 'evening' },
  { key: '19:00', label: '7:00 PM',  hour: 19, session: 'evening' },
  { key: '20:00', label: '8:00 PM',  hour: 20, session: 'evening' },
  { key: '21:00', label: '9:00 PM',  hour: 21, session: 'evening' }
]);

const ALLOWED_SLOTS = Object.freeze(
  Object.fromEntries(HOURLY_SLOTS.map(s => [s.key, s.label]))
);
const SLOT_KEYS = HOURLY_SLOTS.map(s => s.key);
const SLOT_HOUR_MAP = Object.fromEntries(HOURLY_SLOTS.map(s => [s.key, s.hour]));

function isWithinBengaluru(locationStr) {
  const loc = String(locationStr || '').toLowerCase();
  const hasCity = loc.includes('bengaluru') || loc.includes('bangalore');
  const blockedCities = ['mumbai', 'delhi', 'hyderabad', 'chennai', 'pune', 'kolkata', 'goa', 'mysuru', 'mysore', 'mangalore', 'kochi', 'jaipur', 'ahmedabad'];
  if (blockedCities.some(c => loc.includes(c))) return false;
  return hasCity;
}

/* ============================================================================
   3. PASSWORD HASHING, SIGNED SESSIONS & HTML ESCAPING (#01, #03, #11)
   ============================================================================ */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derivedBuf.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, keyBuf);
}

function signSession(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifySession(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function seedAdminIfNeeded() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  if (!adminEmail || !adminPassword) return;
  try {
    const { data: existing, error: selErr } = await supabase
      .from('users')
      .select('id')
      .eq('email', adminEmail)
      .maybeSingle();

    if (selErr) {
      console.error('Admin seed SELECT failed (check SUPABASE_SERVICE_ROLE_KEY & schema):', selErr.code, selErr.message);
      return;
    }

    if (!existing) {
      const { error: insErr } = await supabase.from('users').insert({
        name: 'Saimah Admin',
        email: adminEmail,
        password_hash: hashPassword(adminPassword),
        role: 'admin'
      });
      if (insErr) {
        console.error('Admin seed INSERT failed:', insErr.code, insErr.message);
      } else {
        console.log('Admin account initialized.');
      }
    } else {
      console.log('Admin account already exists in Supabase.');
    }
  } catch (err) {
    console.error('Admin seed check failed:', err.message);
  }
}

/* ============================================================================
   4. EXPRESS APP, HEADERS & RATE LIMITING
   ============================================================================ */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const supabaseOrigin = new URL(SUPABASE_URL).origin;
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.tailwindcss.com', 'https://unpkg.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:', supabaseOrigin],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"]
    }
  },
  crossOriginEmbedderPolicy: false
}));

app.use(express.json({
  limit: '100kb',
  verify: (req, _res, buf) => {
    if (req.originalUrl === '/api/payments/webhook') req.rawBody = buf;
  }
}));
app.use(cookieParser());

const generalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 250, standardHeaders: true, legacyHeaders: false });
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 12, message: { error: 'Too many login attempts. Try again in 15 minutes.' } });
const writeLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: { error: 'Too many requests. Please slow down.' } });

app.use('/api/', generalLimiter);

function attachUser(req, _res, next) {
  req.user = verifySession(req.cookies?.sa_session);
  next();
}
function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
  next();
}
function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Authentication required.' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden: admin access only.' });
  next();
}
app.use(attachUser);

function setSessionCookie(res, user) {
  const token = signSession({ id: user.id, name: user.name, role: user.role, exp: Date.now() + 24 * 60 * 60 * 1000 });
  res.cookie('sa_session', token, {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
  });
}

/* ============================================================================
   5. AUTH ROUTES (#06 Mass Assignment Prevention, #11 Rate Limiting)
   ============================================================================ */
const signupSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(120),
  password: z.string().min(10).max(128)
}).strict();

const loginSchema = z.object({
  email: z.string().trim().email().max(120),
  password: z.string().min(1).max(128)
}).strict();

app.get('/api/auth/me', (req, res) => {
  return res.json({ user: req.user ? { id: req.user.id, name: req.user.name, role: req.user.role } : null });
});

app.post('/api/auth/signup', authLimiter, async (req, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid signup details (password min 10 chars).' });
  const email = parsed.data.email.toLowerCase();
  const safeName = escapeHtml(parsed.data.name);

  const { data, error } = await supabase
    .from('users')
    .insert({ name: safeName, email, password_hash: hashPassword(parsed.data.password), role: 'user' })
    .select('id, name, role')
    .single();

  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'Email already registered.' });
    return res.status(500).json({ error: 'Could not create account.' });
  }
  setSessionCookie(res, data);
  return res.status(201).json({ user: data });
});

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid email or password format.' });

  const emailLower = parsed.data.email.toLowerCase();
  const envAdminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envAdminPass = process.env.ADMIN_PASSWORD?.trim();

  // Always allow configured Render ADMIN_EMAIL + ADMIN_PASSWORD (timing-safe)
  if (envAdminEmail && envAdminPass && emailLower === envAdminEmail) {
    const a = Buffer.from(parsed.data.password, 'utf8');
    const b = Buffer.from(envAdminPass, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      const adminUser = { id: 'env-admin', name: 'Saimah Admin', role: 'admin' };
      setSessionCookie(res, adminUser);
      return res.json({ user: adminUser });
    }
  }

  const { data: user, error } = await supabase
    .from('users')
    .select('id, name, email, password_hash, role')
    .eq('email', emailLower)
    .maybeSingle();

  if (error) console.error('Login DB query error:', error.code, error.message);

  if (error || !user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  setSessionCookie(res, user);
  return res.json({ user: { id: user.id, name: user.name, role: user.role } });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('sa_session', { path: '/' });
  return res.json({ ok: true });
});

/* ============================================================================
   6. AVAILABILITY & CONCURRENCY-SAFE SUPABASE BOOKINGS
      - Postgres UNIQUE INDEX guarantees 1st wins out of 100 simultaneous users
      - Strictly Bengaluru, Karnataka, India
      - Strictly 10AM-3PM & 5PM-9PM
   ============================================================================ */
app.get('/api/services', (_req, res) => {
  return res.json({ services: SERVICE_CATALOG, timeSlots: ALLOWED_SLOTS, serviceArea: 'Bengaluru, Karnataka, India' });
});

function getIstNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false
  }).formatToParts(new Date());
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return {
    date: `${map.year}-${map.month}-${map.day}`,
    hour: Number(map.hour) % 24
  };
}

function isUuid(val) {
  return typeof val === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

app.get('/api/availability', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  const date = String(req.query.date || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Provide date as YYYY-MM-DD.' });
  }
  const { data: rows, error } = await supabase
    .from('bookings')
    .select('time_slot')
    .eq('event_date', date)
    .neq('payment_status', 'cancelled');

  if (error) {
    console.error('Availability error:', error.code, error.message);
    return res.status(500).json({ error: 'Could not check availability.' });
  }
  const taken = new Set((rows || []).map(r => r.time_slot));
  const ist = getIstNow();
  const isPastDate = date < ist.date;
  const isToday = date === ist.date;

  const slots = {};
  for (const s of HOURLY_SLOTS) {
    const isBooked = taken.has(s.key);
    slots[s.key] = {
      key: s.key,
      label: s.label,
      session: s.session,
      available: !isBooked,
      reason: isBooked ? 'booked' : 'open'
    };
  }

  return res.json({
    date,
    serverIstDate: ist.date,
    slots
  });
});

const bookingSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^(\+91[\-\s]?)?[6-9]\d{9}$/, 'Valid 10-digit Indian mobile number required'),
  email: z.string().trim().email().max(120),
  serviceKey: z.enum(['bridal', 'engagement', 'party', 'hairstyle', 'trial']),
  quantity: z.number().int().min(1).max(10).default(1),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeSlot: z.enum(['10:00','11:00','12:00','13:00','14:00','15:00','17:00','18:00','19:00','20:00','21:00']),
  location: z.string().trim().min(5).max(160),
  notes: z.string().trim().max(500).default(''),
  couponCode: z.string().trim().max(24).optional()
}).strict();

app.post('/api/bookings', writeLimiter, async (req, res) => {
  const parsed = bookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide valid name, 10-digit Indian phone, email, date, slot, and Bengaluru location.' });
  }

  const { customerName, phone, email, serviceKey, quantity, eventDate, timeSlot, location, notes, couponCode } = parsed.data;
  if (!isWithinBengaluru(location)) {
    return res.status(400).json({ error: 'Sorry, bookings are currently accepted only within Bengaluru, Karnataka, India.' });
  }

  const ist = getIstNow();
  if (eventDate < ist.date) {
    return res.status(400).json({ error: 'Please choose today or a future date in Bengaluru (IST).' });
  }

  const service = SERVICE_CATALOG[serviceKey];
  const unitPriceInr = service.priceInr;
  const subtotal = unitPriceInr * quantity;
  const userId = req.user && isUuid(req.user.id) ? req.user.id : null;
  let discountInr = 0;
  let appliedCoupon = null;

  if (couponCode) {
    const code = couponCode.toUpperCase();
    const { data: coupon } = await supabase.from('coupons').select('*').eq('code', code).maybeSingle();
    if (!coupon || coupon.used_count >= coupon.max_uses) {
      return res.status(400).json({ error: 'Coupon is invalid or expired.' });
    }
    if (userId) {
      const { data: redeemed } = await supabase
        .from('coupon_redemptions')
        .select('coupon_code')
        .eq('coupon_code', code)
        .eq('user_id', userId)
        .maybeSingle();
      if (redeemed) return res.status(409).json({ error: 'You have already used this coupon.' });
    }
    discountInr = Math.round(subtotal * (coupon.discount_percent / 100));
    appliedCoupon = code;
  }

  const totalInr = Math.max(0, subtotal - discountInr);

  // Atomic insert — Postgres UNIQUE index blocks double booking even under 100 concurrent requests!
  const { data: inserted, error } = await supabase
    .from('bookings')
    .insert({
      user_id: userId,
      customer_name: escapeHtml(customerName),
      phone,
      email: email.toLowerCase(),
      service_key: serviceKey,
      service_label: service.label,
      quantity,
      event_date: eventDate,
      time_slot: timeSlot,
      location: escapeHtml(location),
      notes: escapeHtml(notes),
      coupon_code: appliedCoupon,
      unit_price_inr: unitPriceInr,
      discount_inr: discountInr,
      total_inr: totalInr,
      payment_status: 'pending'
    })
    .select('id, customer_name, phone, email, service_label, event_date, time_slot, location, total_inr, payment_status')
    .single();

  if (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'This slot was just booked by another client. Only one client is allowed per time window — please pick another slot.'
      });
    }
    console.error('Booking insert error:', error.code, error.message);
    return res.status(500).json({ error: 'Could not lock booking slot: ' + (error.message || 'Database error') });
  }

  const bookingResp = {
    bookingId: inserted.id,
    customerName: inserted.customer_name,
    phone: inserted.phone,
    email: inserted.email,
    serviceLabel: inserted.service_label,
    eventDate: inserted.event_date,
    timeSlot: inserted.time_slot,
    timeWindow: ALLOWED_SLOTS[inserted.time_slot],
    location: inserted.location,
    totalInr: inserted.total_inr,
    paymentStatus: inserted.payment_status
  };

  sendBookingConfirmationEmail(bookingResp);
  const waResult = await sendClientWhatsAppConfirmation(bookingResp);
  const ownerWa = normalizeIndianWhatsApp(process.env.OWNER_WHATSAPP_NUMBER || bookingResp.phone);
  const whatsappUrl = `https://wa.me/${ownerWa}?text=${encodeURIComponent(buildBookingWhatsAppText(bookingResp))}`;

  sendOwnerPushNotification(
    `New Booking: ${bookingResp.customerName}`,
    `${bookingResp.serviceLabel} | ${bookingResp.eventDate} at ${bookingResp.timeWindow} IST | ${bookingResp.location} | Phone: ${bookingResp.phone}`
  );
  return res.status(201).json({
    booking: {
      ...bookingResp,
      whatsappAutoSent: waResult.sent,
      whatsappUrl
    }
  });
});

app.get('/api/bookings/:id', requireAuth, async (req, res) => {
  const { data: booking } = await supabase.from('bookings').select('*').eq('id', req.params.id).maybeSingle();
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.user_id !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: you do not own this booking.' });
  }
  return res.json({ booking });
});

/* ============================================================================
   7. VERIFIED PAYMENT WEBHOOK (#08)
   ============================================================================ */
app.post('/api/payments/webhook', async (req, res) => {
  if (!WEBHOOK_SECRET) return res.status(503).json({ error: 'Payment webhook not configured.' });
  const signature = req.get('x-razorpay-signature') || '';
  const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(req.rawBody || '').digest('hex');
  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }
  const { bookingId, status } = req.body || {};
  if (typeof bookingId === 'string' && status === 'captured') {
    await supabase.from('bookings').update({ payment_status: 'paid' }).eq('id', bookingId);
  }
  return res.json({ received: true });
});

/* ============================================================================
   8. MAGIC-BYTE VERIFIED SUPABASE STORAGE REVIEWS (#14 selfie.jpg.php Defense)
      - Pending uploads go into PRIVATE bucket `review-pending`
      - Only after Admin approves does the file move to PUBLIC `review-approved`
   ============================================================================ */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

function detectRealImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xFF && buffer[1] === 0xD8 && buffer[2] === 0xFF) return { ext: '.jpg', mime: 'image/jpeg' };
  if (
    buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47 &&
    buffer[4] === 0x0D && buffer[5] === 0x0A && buffer[6] === 0x1A && buffer[7] === 0x0A
  ) return { ext: '.png', mime: 'image/png' };
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
    return { ext: '.webp', mime: 'image/webp' };
  }
  return null;
}

const reviewSchema = z.object({
  clientName: z.string().trim().min(2).max(60),
  serviceLabel: z.string().trim().min(2).max(60),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(5).max(400)
});

async function promotePhotoToApproved(photoPath) {
  if (!photoPath) return;
  const { data: blob, error: dlErr } = await supabase.storage.from(BUCKET_PENDING).download(photoPath);
  if (dlErr || !blob) return;
  const buf = Buffer.from(await blob.arrayBuffer());
  const contentType = photoPath.endsWith('.png') ? 'image/png' : photoPath.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
  const { error: upErr } = await supabase.storage.from(BUCKET_APPROVED).upload(photoPath, buf, { contentType, upsert: true });
  if (!upErr) {
    await supabase.storage.from(BUCKET_PENDING).remove([photoPath]);
  }
}

// Public GET: returns ONLY owner-approved reviews (persists across reloads & auto-promotes photos if approved in Supabase UI)
app.get('/api/reviews', async (_req, res) => {
  const { data: rows, error } = await supabase
    .from('reviews')
    .select('id, client_name, service_label, rating, comment, photo_path, created_at')
    .eq('status', 'approved')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) return res.status(500).json({ error: 'Could not load reviews.' });

  const reviews = await Promise.all((rows || []).map(async r => {
    let photoUrl = null;
    if (r.photo_path) {
      // Auto-migrate if owner set status='approved' directly in Supabase Table Editor
      await promotePhotoToApproved(r.photo_path);
      const { data } = supabase.storage.from(BUCKET_APPROVED).getPublicUrl(r.photo_path);
      photoUrl = data?.publicUrl || null;
    }
    return {
      id: r.id,
      name: r.client_name,
      service: r.service_label,
      rating: r.rating,
      comment: r.comment,
      photoUrl,
      createdAt: r.created_at
    };
  }));
  return res.json({ reviews });
});

// Public POST: stores photo in PRIVATE bucket + inserts status='pending'
app.post('/api/reviews', writeLimiter, upload.single('photo'), async (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Please fill in your name, rating (1–5), and feedback.' });

  let photoPath = null;
  if (req.file && req.file.buffer) {
    const detected = detectRealImageType(req.file.buffer);
    if (!detected) {
      return res.status(400).json({ error: 'Only real JPEG, PNG, or WebP images are allowed.' });
    }
    photoPath = `rev_${crypto.randomUUID()}${detected.ext}`;
    const { error: upErr } = await supabase.storage
      .from(BUCKET_PENDING)
      .upload(photoPath, req.file.buffer, { contentType: detected.mime, upsert: false });

    if (upErr) {
      console.error('Upload error:', upErr.message);
      return res.status(500).json({ error: 'Could not upload photo.' });
    }
  }

  const { data, error } = await supabase
    .from('reviews')
    .insert({
      client_name: escapeHtml(parsed.data.clientName),
      service_label: escapeHtml(parsed.data.serviceLabel),
      rating: parsed.data.rating,
      comment: escapeHtml(parsed.data.comment),
      photo_path: photoPath,
      status: 'pending'
    })
    .select('id, status')
    .single();

  if (error) {
    console.error('Review insert error:', error.code, error.message, error.details || '', error.hint || '');
    if (photoPath) await supabase.storage.from(BUCKET_PENDING).remove([photoPath]);
    return res.status(500).json({ error: 'Could not submit review: ' + (error.message || 'Database error') });
  }
  sendOwnerPushNotification(
    `New Review: ${parsed.data.clientName} (${parsed.data.rating}★)`,
    `${parsed.data.serviceLabel} — Open /admin-app to approve or reject.`
  );
  return res.status(202).json({
    message: 'Thank you! Your review & photo are awaiting verification by Saimah.',
    reviewId: data.id,
    status: 'pending'
  });
});

// Admin GET: pending + approved reviews with preview URLs
app.get('/api/admin/reviews', requireAdmin, async (_req, res) => {
  const { data: rows, error } = await supabase
    .from('reviews')
    .select('*')
    .in('status', ['pending', 'approved'])
    .order('created_at', { ascending: false })
    .limit(150);

  if (error) {
    console.error('Admin load reviews error:', error.message);
    return res.status(500).json({ error: 'Could not load reviews.' });
  }

  const mapped = await Promise.all((rows || []).map(async r => {
    let previewUrl = null;
    if (r.photo_path) {
      if (r.status === 'pending') {
        const { data } = await supabase.storage.from(BUCKET_PENDING).createSignedUrl(r.photo_path, 600);
        previewUrl = data?.signedUrl || null;
      } else {
        const { data } = supabase.storage.from(BUCKET_APPROVED).getPublicUrl(r.photo_path);
        previewUrl = data?.publicUrl || null;
      }
    }
    return {
      id: r.id,
      name: r.client_name,
      service: r.service_label,
      rating: r.rating,
      comment: r.comment,
      photoUrl: previewUrl,
      status: r.status,
      createdAt: r.created_at
    };
  }));

  return res.json({
    reviews: mapped.filter(r => r.status === 'pending'),
    approved: mapped.filter(r => r.status === 'approved')
  });
});

// Admin DELETE: permanently deletes review row + photo from BOTH buckets
app.delete('/api/admin/reviews/:id', requireAdmin, async (req, res) => {
  const { data: rev } = await supabase.from('reviews').select('*').eq('id', req.params.id).maybeSingle();
  if (!rev) return res.status(404).json({ error: 'Review not found.' });

  if (rev.photo_path) {
    await supabase.storage.from(BUCKET_PENDING).remove([rev.photo_path]);
    await supabase.storage.from(BUCKET_APPROVED).remove([rev.photo_path]);
  }
  const { error } = await supabase.from('reviews').delete().eq('id', req.params.id);
  if (error) return res.status(500).json({ error: 'Could not delete review.' });
  return res.json({ ok: true, deleted: true });
});

// Admin APPROVE: moves photo from PRIVATE bucket -> PUBLIC bucket
app.post('/api/admin/reviews/:id/approve', requireAdmin, async (req, res) => {
  const { data: rev } = await supabase.from('reviews').select('*').eq('id', req.params.id).maybeSingle();
  if (!rev) return res.status(404).json({ error: 'Review not found.' });

  if (rev.photo_path && rev.status === 'pending') {
    const { data: blob, error: dlErr } = await supabase.storage.from(BUCKET_PENDING).download(rev.photo_path);
    if (!dlErr && blob) {
      const buf = Buffer.from(await blob.arrayBuffer());
      const contentType = rev.photo_path.endsWith('.png') ? 'image/png' : rev.photo_path.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
      await supabase.storage.from(BUCKET_APPROVED).upload(rev.photo_path, buf, { contentType, upsert: true });
      await supabase.storage.from(BUCKET_PENDING).remove([rev.photo_path]);
    }
  }

  await supabase.from('reviews').update({ status: 'approved' }).eq('id', req.params.id);
  return res.json({ ok: true, status: 'approved' });
});

// Admin REJECT: deletes private photo permanently
app.post('/api/admin/reviews/:id/reject', requireAdmin, async (req, res) => {
  const { data: rev } = await supabase.from('reviews').select('*').eq('id', req.params.id).maybeSingle();
  if (!rev) return res.status(404).json({ error: 'Review not found.' });

  if (rev.photo_path) {
    await supabase.storage.from(BUCKET_PENDING).remove([rev.photo_path]);
    await supabase.storage.from(BUCKET_APPROVED).remove([rev.photo_path]);
  }
  await supabase.from('reviews').update({ status: 'rejected' }).eq('id', req.params.id);
  return res.json({ ok: true, status: 'rejected' });
});

// Admin bookings view
app.get('/api/admin/bookings', requireAdmin, async (_req, res) => {
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select('*')
    .order('event_date', { ascending: true })
    .limit(200);
  if (error) return res.status(500).json({ error: 'Could not load bookings.' });
  return res.json({ bookings: bookings || [] });
});

// Admin CANCEL booking: frees the time slot immediately for real-time users
app.post('/api/admin/bookings/:id/cancel', requireAdmin, async (req, res) => {
  const { error } = await supabase
    .from('bookings')
    .update({ payment_status: 'cancelled' })
    .eq('id', req.params.id);
  if (error) {
    console.error('Admin cancel booking error:', error.message);
    return res.status(500).json({ error: 'Could not cancel booking.' });
  }
  return res.json({ ok: true, status: 'cancelled' });
});


/* ============================================================================
   8B. DEDICATED OWNER-ONLY BACKEND DASHBOARD (/admin)
       - Completely separate from the public portfolio page
       - Approve/Reject client reviews & photos + view Bengaluru bookings
   ============================================================================ */
app.get('/admin', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.type('html').send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>saimahartistry — Private Owner Dashboard</title>
  <script src="https://cdn.tailwindcss.com/3.4.17"></script>
</head>
<body class="min-h-screen bg-[#141010] text-[#F9F1EC] font-sans p-4 sm:p-8">
  <div class="max-w-5xl mx-auto space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
      <div>
        <div class="text-xs uppercase tracking-[0.25em] text-[#D9A08B]">Private Backend Panel</div>
        <h1 class="text-2xl sm:text-3xl font-serif">saimahartistry · Owner Control</h1>
      </div>
      <div class="flex items-center gap-3">
        <a href="/" class="px-3.5 py-2 rounded-full text-xs border border-white/15 hover:border-[#D9A08B]">View Public Site</a>
        <button id="logout-btn" class="hidden px-3.5 py-2 rounded-full text-xs bg-rose-700 text-white">Log out</button>
      </div>
    </div>

    <div id="login-card" class="max-w-md mx-auto bg-[#1E1717] border border-white/10 rounded-2xl p-6 space-y-4">
      <h2 class="text-lg font-medium">Owner Sign In</h2>
      <p class="text-xs text-[#B6A19B]">Sign in with your ADMIN_EMAIL and ADMIN_PASSWORD configured on Render.</p>
      <form id="login-form" class="space-y-3">
        <input id="email" type="email" required placeholder="Admin Email" class="w-full px-3.5 py-2.5 rounded-xl bg-[#141010] border border-white/15 text-sm" />
        <input id="password" type="password" required placeholder="Admin Password" class="w-full px-3.5 py-2.5 rounded-xl bg-[#141010] border border-white/15 text-sm" />
        <button type="submit" class="w-full py-2.5 rounded-full bg-[#D9A08B] text-[#141010] text-xs font-semibold uppercase tracking-widest">Sign In</button>
        <div id="login-err" class="text-xs text-rose-400"></div>
      </form>
    </div>

    <div id="dashboard" class="hidden space-y-8">
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-medium">Pending Client Reviews &amp; Photos</h2>
          <button id="refresh-btn" class="px-3 py-1.5 rounded-full text-xs border border-white/15 hover:border-[#D9A08B]">Refresh</button>
        </div>
        <div id="reviews-list" class="grid grid-cols-1 md:grid-cols-2 gap-4"></div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-medium">Published Reviews (Live on Site)</h2>
        <div id="approved-list" class="grid grid-cols-1 md:grid-cols-2 gap-4"></div>
      </section>

      <section class="space-y-3">
        <h2 class="text-xl font-medium">Bengaluru Bookings</h2>
        <div id="bookings-list" class="space-y-3"></div>
      </section>
    </div>
  </div>

  <script>
    function esc(s) {
      return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
    }

    async function loadDashboard() {
      const rRes = await fetch('/api/admin/reviews');
      if (rRes.status === 401 || rRes.status === 403) {
        document.getElementById('login-card').classList.remove('hidden');
        document.getElementById('dashboard').classList.add('hidden');
        document.getElementById('logout-btn').classList.add('hidden');
        return;
      }
      document.getElementById('login-card').classList.add('hidden');
      document.getElementById('dashboard').classList.remove('hidden');
      document.getElementById('logout-btn').classList.remove('hidden');

      const { reviews = [], approved = [] } = await rRes.json();
      const revBox = document.getElementById('reviews-list');
      if (reviews.length === 0) {
        revBox.innerHTML = '<div class="p-6 rounded-2xl border border-dashed border-white/15 text-xs text-[#B6A19B]">No pending reviews to verify.</div>';
      } else {
        revBox.innerHTML = reviews.map(r => \`
          <div class="bg-[#1E1717] border border-white/10 rounded-2xl p-4 space-y-3">
            <div class="flex justify-between text-xs">
              <strong>\${esc(r.name)} · \${esc(r.service)}</strong>
              <span class="text-[#D9A08B]">\${'★'.repeat(r.rating)}</span>
            </div>
            <p class="text-xs text-[#B6A19B]">\${esc(r.comment)}</p>
            \${r.photoUrl ? \`<img src="\${r.photoUrl}" class="w-40 h-48 object-cover rounded-xl border border-white/10" />\` : ''}
            <div class="flex gap-2 pt-1">
              <button data-approve="\${r.id}" class="px-3.5 py-1.5 rounded-full text-xs bg-emerald-600 text-white font-medium">Approve &amp; Publish</button>
              <button data-reject="\${r.id}" class="px-3.5 py-1.5 rounded-full text-xs bg-rose-700 text-white font-medium">Reject &amp; Delete</button>
            </div>
          </div>\`).join('');

        revBox.querySelectorAll('[data-approve]').forEach(b => b.addEventListener('click', async () => {
          b.disabled = true; b.textContent = 'Publishing...';
          const res = await fetch('/api/admin/reviews/' + b.dataset.approve + '/approve', { method: 'POST' });
          if (res.ok) loadDashboard();
        }));
        revBox.querySelectorAll('[data-reject]').forEach(b => b.addEventListener('click', async () => {
          b.disabled = true; b.textContent = 'Deleting...';
          const res = await fetch('/api/admin/reviews/' + b.dataset.reject + '/reject', { method: 'POST' });
          if (res.ok) loadDashboard();
        }));
      }

      const appBox = document.getElementById('approved-list');
      if (approved.length === 0) {
        appBox.innerHTML = '<div class="p-6 rounded-2xl border border-dashed border-white/15 text-xs text-[#B6A19B]">No published reviews yet.</div>';
      } else {
        appBox.innerHTML = approved.map(r => \`
          <div class="bg-[#1E1717] border border-white/10 rounded-2xl p-4 space-y-3">
            <div class="flex justify-between text-xs">
              <strong>\${esc(r.name)} · \${esc(r.service)}</strong>
              <span class="text-[#D9A08B]">\${'★'.repeat(r.rating)}</span>
            </div>
            <p class="text-xs text-[#B6A19B]">\${esc(r.comment)}</p>
            \${r.photoUrl ? \`<img src="\${r.photoUrl}" class="w-40 h-48 object-cover rounded-xl border border-white/10" />\` : ''}
            <div class="flex gap-2 pt-1">
              <button data-delete="\${r.id}" class="px-3.5 py-1.5 rounded-full text-xs bg-rose-700 text-white font-medium">Delete Permanently</button>
            </div>
          </div>\`).join('');

        appBox.querySelectorAll('[data-delete]').forEach(b => b.addEventListener('click', async () => {
          if (!confirm('Permanently delete this review and photo from the website and Supabase?')) return;
          b.disabled = true; b.textContent = 'Deleting...';
          const res = await fetch('/api/admin/reviews/' + b.dataset.delete, { method: 'DELETE' });
          if (res.ok) loadDashboard();
        }));
      }

      const bRes = await fetch('/api/admin/bookings');
      if (bRes.ok) {
        const { bookings = [] } = await bRes.json();
        const bkBox = document.getElementById('bookings-list');
        if (bookings.length === 0) {
          bkBox.innerHTML = '<div class="p-6 rounded-2xl border border-dashed border-white/15 text-xs text-[#B6A19B]">No bookings yet.</div>';
        } else {
          bkBox.innerHTML = bookings.map(b => \`
            <div class="bg-[#1E1717] border border-white/10 rounded-2xl p-4 text-xs flex flex-wrap justify-between gap-3">
              <div>
                <div class="font-semibold text-sm">\${esc(b.customer_name)} — \${esc(b.service_label)}</div>
                <div class="text-[#B6A19B] mt-1">\${esc(b.event_date)} · \${esc(({ '10:00':'10:00 AM','11:00':'11:00 AM','12:00':'12:00 PM','13:00':'1:00 PM','14:00':'2:00 PM','15:00':'3:00 PM','17:00':'5:00 PM','18:00':'6:00 PM','19:00':'7:00 PM','20:00':'8:00 PM','21:00':'9:00 PM','morning_10_15':'10:00 AM–3:00 PM','evening_17_21':'5:00 PM–9:00 PM' })[b.time_slot] || b.time_slot)} · \${esc(b.location)}</div>
                <div class="text-[#D9A08B] mt-1">📞 \${esc(b.phone)} · ✉️ \${esc(b.email)}</div>
              </div>
              <div class="text-right flex flex-col items-end gap-2">
                <span class="px-2.5 py-1 rounded-full bg-white/10 uppercase tracking-wider text-[10px]">\${esc(b.payment_status)}</span>
                \${b.payment_status !== 'cancelled' ? \`<button data-cancel-bk="\${b.id}" class="px-3 py-1 rounded-full text-[11px] bg-rose-700 text-white">Cancel &amp; Free Slot</button>\` : ''}
              </div>
            </div>\`).join('');
          bkBox.querySelectorAll('[data-cancel-bk]').forEach(btn => btn.addEventListener('click', async () => {
            if (!confirm('Cancel this booking and make the slot available again immediately?')) return;
            btn.disabled = true; btn.textContent = 'Freeing...';
            const res = await fetch('/api/admin/bookings/' + btn.dataset.cancelBk + '/cancel', { method: 'POST' });
            if (res.ok) loadDashboard();
          }));
        }
      }
    }

    document.getElementById('login-form').addEventListener('submit', async e => {
      e.preventDefault();
      document.getElementById('login-err').textContent = '';
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: document.getElementById('email').value.trim(),
          password: document.getElementById('password').value
        })
      });
      const data = await res.json();
      if (!res.ok) { document.getElementById('login-err').textContent = data.error || 'Login failed.'; return; }
      loadDashboard();
    });

    document.getElementById('logout-btn').addEventListener('click', async () => {
      await fetch('/api/auth/logout', { method: 'POST' });
      loadDashboard();
    });
    document.getElementById('refresh-btn').addEventListener('click', loadDashboard);
    loadDashboard();
  </script>
</body>
</html>`);
});

/* ============================================================================
   9. STATIC FRONTEND & SAFE ERROR HANDLER
   ============================================================================ */
app.get(['/admin-app', '/admin-app/'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.sendFile(path.join(__dirname, 'public', 'admin-app', 'index.html'));
});

app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));

app.use((_req, res) => res.status(404).json({ error: 'Not found.' }));

app.use((err, _req, res, _next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File too large (max 5 MB).' });
  console.error('Unhandled error:', err.message);
  return res.status(500).json({ error: 'Internal server error.' });
});

seedAdminIfNeeded().finally(() => {
  app.listen(PORT, () => {
    console.log(`saimahartistry Supabase server running on http://localhost:${PORT}`);
  });
});
