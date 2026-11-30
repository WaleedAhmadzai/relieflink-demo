# ReliefLink — privacy-first flood-relief coordination (demo)

Interactive demo for the **CS4001 Professional Practices in IT** project (Fall 2026): *Professional Practices Compliance & Ethics Audit*.

ReliefLink is a conceptual offline-first registration and aid-coordination platform for NGOs and disaster authorities in Pakistan. This demo turns the controls described in our report into working features, so each GDPR, draft-PDPB, PECA 2016 and IEEE/ACM requirement can be shown live rather than only described.

> **Disclosure.** ReliefLink Foundation, its contacts and every household here are fictional. All data is synthetic and generated in the browser; nothing is sent to a server. The scoring model is a simplified transparent model standing in for the planned gradient-boosted model. Parts of the code were written with AI assistance.

## Run it

It is a static site with no build step and no dependencies.

```bash
python -m http.server 5510
# then open http://localhost:5510
```

Any static server works. It must be served over `http://localhost` or `https://` because the Web Crypto API needs a secure context (opening `index.html` from the file system will not work).

## What to try (5-minute tour)

| Role | Screen | What it demonstrates |
| --- | --- | --- |
| Field worker | Register household | Consent per purpose in Urdu/English with audio, equal Accept/Decline, ID-optional pathway, ~12 fields. CNIC becomes an HMAC-SHA256 keyed hash; name and phone are AES-256-GCM encrypted; duplicates are caught without revealing a CNIC. |
| Caseworker | Case review | Advisory score with a per-factor explanation, logged identity reveal, four-eyes override, blocked CSV export (PECA s.4). |
| Caseworker / DPO | Model & fairness | Release gate that blocks the model if recall differs by more than 5 pp across district, gender of household head or disability. Toggle the biased variant to see it fail. |
| Distribution officer | Aid distribution | Token vouchers instead of ID numbers, and a SHA-256 hash-chained ledger. Use "Simulate insider tampering" then "Verify chain" (PECA s.5). |
| Donor / authority | Impact dashboard | Aggregates only, with small cells (k < 10) suppressed plus complementary suppression. Row-level download is refused. |
| Beneficiary | Privacy Centre | View, download (JSON/CSV), correct and delete your record; withdraw consent in one tap; request human review (GDPR Art. 15–17, 20, 22). |
| Security lead & DPO | Security & DPO | SIEM alert simulations, hash-chained audit log with integrity check, and a six-phase breach-response drill with the 72-hour clock. |
| Everyone | Compliance map | GDPR/PDPB, PECA 2016, revenue and attention-economy audit, ethics codes, risk register, team structure and Secure SDLC, each linked to the feature that satisfies it. |

Opening a page your role is not allowed to see shows role-based access control and writes the attempt to the audit log.

## Professional practices shown in the code

- **Data minimisation:** the record schema in `js/store.js` has no religion, ethnicity, biometrics, photos or GPS.
- **Encryption and hashing:** `js/core.js` uses the browser's Web Crypto API (AES-256-GCM, HMAC-SHA256, SHA-256). Keys sit in a simulated KMS, apart from the data.
- **No third parties:** no CDNs, fonts, analytics or trackers. A strict Content-Security-Policy in `index.html` allows only same-origin resources.
- **Output escaping:** every user-supplied value is HTML-escaped before rendering.
- **No attention-economy patterns:** paginated lists, no streaks, badges or engagement notifications.

## Structure

```
index.html        entry point and CSP
css/styles.css    design system (light and dark themes)
js/core.js        crypto, scoring model, fairness audit, hash chains
js/store.js       state, synthetic seed data, audit log, SIEM rules
js/ui.js          icons, modal, toast, shared components
js/pages.js       all screens and their actions
js/app.js         shell, router, access control
```

## Group

- Jaisha Muhammad — Parts A & B, product owner and DPO
- Waleed Ahmedzai — Parts C & D, security lead
- Maryam Zafar — Parts E–G, engineering, ML and QA

## Licence

MIT. See `LICENSE`.
