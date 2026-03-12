# Frontend Form Security Log

**Date:** March 2, 2026

## Overview
This log documents the frontend security implementations applied to protect the static forms (`Contact.jsx` and `QuoteModal.jsx`) connected to the FormSubmit API. Since the website currently has no backend server, these measures represent the maximum possible client-side defensive posture.

## 1. Strong Frontend Validation
- **Required Fields:** All mandatory fields have strict HTML5 `required` attributes coupled with JavaScript state validation.
- **Regex Patterns:**
  - **Email:** Validated against a standard RFC-compliant regex structure.
  - **Mobile Number:** Restricted to exactly 10 digits (`^\d{10}$`).
- **Whitespace & Trimming:** All inputs are trimmed (`.trim()`) prior to evaluation and payload submission.
- **HTML/Script Prevention:** Textarea and input payloads are sanitized to prevent `<script>` injections or Cross-Site Scripting (XSS) via regex (`/<[^>]*>?/gm`).
- **Length Constraints:** Added explicit `maxLength` limits to name (50), phone (10), email (100), and message bodies (500) to prevent buffer exhaustion/spam.

## 2. Anti-Spam Protection
- **Submission Cooldown:** Implemented a 30-second localized cooldown timer. Once form submission succeeds, a timestamp is written to `localStorage`. The submission button is disabled globally across reloads until the timer expires.
- **Hidden Honeypot Field:** Deployed a hidden input (`_honey`) that normal users cannot see or interact with. If a bot fills out this hidden field, FormSubmit will silently discard the request.
- **Google reCAPTCHA v2:** Integrated `react-google-recaptcha` as a blocking mechanism before form submission. The form refuses to transmit unless a verified payload token is acquired.

## 3. File Upload Protection (`QuoteModal.jsx`)
- **MIME Type Validation:** The attachment input restricted strictly to `image/jpeg`, `image/png`, and `image/webp`. 
- **File Size Checks:** Added JavaScript validation to read the `file.size` object. If the file exceeds `10 * 1024 * 1024` bytes (10MB), the UI immediately rejects it.

## 4. Secure UX
- **Button Locking:** The submit button is forcefully disabled during the `isSubmitting` / `isLoading` lifecycle phase to prevent double-click multithreading anomalies.
- **Generic Error Responses:** Overrode default API failure traces with generic UI alerts (e.g., "Error sending message. Please check your connection") to hide the networking layer from potential attackers.

## 5. Security Headers
- Advanced headers were deployed at the hosting layer (Vercel/Netlify/Apache configurations) to fortify the frontend environment:
  - `Content-Security-Policy`
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
