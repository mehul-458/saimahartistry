# saimahartistry Security Hardening Checklist

How this backend defends against all 14 common "vibe-coded app" attacks:

| # | Attack | Defense Implemented |
|---|--------|---------------------|
| 01 | **Script in username (XSS)** | `helmet()` security headers + strict HTML escaping helper (`escapeHtml`) on all user inputs before returning/rendering. |
| 02 | **URL ki ID badli (IDOR)** | UUIDv4 primary keys + strict ownership checks (`booking.user_id === req.user.id \|\| req.user.role === 'admin'`). |
| 03 | **/admin seedha (Broken Access Control)** | All `/api/admin/*` routes require `requireAuth` + `requireAdmin` verifying signed `HttpOnly; SameSite=Strict` cookies. |
| 04 | **API key in browser** | Zero secrets or keys exist inside `public/index.html`; all secrets stay server-side in `process.env`. |
| 05 | **Prompt injection** | No unguarded AI/LLM endpoint; all form inputs are strictly length-capped and treated as inert text. |
| 06 | **Signup pe admin (Mass Assignment)** | `zod` schema strips unknown fields and `/api/auth/signup` hardcodes `role = 'user'`. |
| 07 | **₹1 ka plan (Price Tampering)** | Client-sent prices are ignored; total is calculated strictly on the server from `SERVICE_PRICES`. |
| 08 | **Fake payment** | `/api/payments/webhook` verifies HMAC-SHA256 signature with `crypto.timingSafeEqual` before marking bookings paid. |
| 09 | **Coupon x100** | Server-side coupon map with atomic usage-count limit & single-use checks per user. |
| 10 | **Order -1 item** | `zod` enforces `quantity` as an integer between `1` and `10`. |
| 11 | **Login code guess (Brute Force)** | `express-rate-limit` caps auth attempts + `crypto.scryptSync` password hashing + `timingSafeEqual`. |
| 12 | **DROP TABLE (SQL Injection)** | SQLite prepared statements (`?` placeholders) exclusively; zero string interpolation in SQL. |
| 13 | **Git mein .env** | `.gitignore` blocks `.env`, `.env.*`, `data/`, `uploads/`, and `*.db`. Only `.env.example` is committed. |
| 14 | **selfie.jpg.php (Malicious Upload)** | `multer` memory buffer + **magic-byte signature inspection** (JPEG/PNG/WebP only) + UUID filename + safe single extension + `X-Content-Type-Options: nosniff`. |
