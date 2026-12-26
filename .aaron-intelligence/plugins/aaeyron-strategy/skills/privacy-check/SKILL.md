---
name: privacy-check
description: Checks how an app collects, uses, keeps and deletes personal data against the Philippine Data Privacy Act of 2012 (RA 10173) and GDPR when it applies: consent, privacy notice, collecting only what is needed, retention, user rights and breach steps. Use when an app or capstone collects names, emails, location, IDs, health or school records, or asks about data privacy, consent forms or the NPC.
---

# privacy-check

Collect less, explain clearly, protect what you keep, and delete it when it is no longer
needed. This is a practical checklist, not legal advice: for a real business or sensitive
data at scale, tell the user to have a lawyer or the organization's Data Protection
Officer (DPO) review it.

## First: check the latest rules

Privacy rules and National Privacy Commission (NPC) circulars change. Before the check,
use your web search tool on privacy.gov.ph for the newest circulars on consent,
registration and breach notification. Note the date and what changed. No search tool?
Use `references/ra10173-checklist.md` and say it was not checked against the newest rules.

## Step 1: Map the data

| Data | Personal or sensitive? | Why we need it | Where stored | Who can see it | Kept until |
|---|---|---|---|---|---|

Sensitive personal information under RA 10173 includes: health, education records,
government-issued IDs (for example SSS, TIN, passport, driver's license numbers), age,
marital status, religion, ethnicity, political views and legal cases. Photos of faces,
precise location and data about minors need the same extra care.

## Step 2: Check the three principles

1. **Transparency:** users are told, in plain words and before they share anything, what
   is collected, why, who sees it, and how long it is kept.
2. **Legitimate purpose:** each item in the map has a clear reason tied to a feature.
3. **Proportionality:** collect only what that purpose needs. Cut every field without a
   reason (birthday when age range will do, full address when city will do).

## Step 3: Consent and notice

- A privacy notice is linked on sign-up and in settings. A template is in
  `references/ra10173-checklist.md`.
- Consent is a clear action (an unticked box, a button), specific to the purpose, and as
  easy to withdraw as to give. No pre-ticked boxes; no consent hidden in the terms.
- Minors: get a parent's or guardian's consent too, and collect even less.
- AI features: tell users when what they type is sent to an AI provider (see
  `llm-feature-safety`).

## Step 4: Protect it

- Access control on every table or bucket with personal data (Row Level Security or the
  same), checked with a second test account.
- Encrypted in transit (HTTPS) and at rest (the provider's encryption is enough for most
  apps). Sensitive fields are not written to logs or analytics.
- Passwords are handled by the login provider, never stored by you.
- Only the people who need it can see it; remove access when someone leaves the team.

## Step 5: Keep, delete and answer requests

- A retention period for each data type, and a way to delete it when the period ends.
- Users can see, correct, download and delete their data (rights to access,
  rectification, portability and erasure). A simple "Delete my account" that really
  deletes, or a clear email contact, is the minimum.
- Name who answers privacy requests (the DPO for organizations).

## Step 6: If data leaks (breach plan)

Write a short plan: how to stop it, who decides, and how to tell people. Under NPC rules,
serious breaches of sensitive or identity-risk data must be reported to the NPC and to
affected users within 72 hours of knowing. Check the current circular for the exact
rules. Organizations may also need to register with the NPC; check the current
registration circular.

## For capstone and thesis work

- Survey and interview respondents sign an informed consent form (template in the
  reference): purpose, voluntary, can stop anytime, how data is kept and when it is
  deleted. Minors need a guardian's consent.
- Report results without names; store raw answers in a private folder; delete them after
  the study is approved, as stated in the form.
- Write this under "Ethical considerations" in Chapter 3 (`capstone-paper`).

## Open source helpers

- `security-and-hardening` (addyosmani): access control, encryption, secrets and safe
  logging in code.
- `observability-and-instrumentation` (addyosmani): logs and analytics without personal data.

This skill adds: the RA 10173 data map, the three principles, consent and notice
templates, retention, user rights, the breach plan, and capstone ethics.

## Output

```
Privacy: PASS / PASS WITH FIXES / BLOCK
Rules checked: <date>, <sources>, changes: <list or none>
Data map: <n items>, sensitive: <list>
Cut (not needed): <fields>
Consent and notice: <ok / missing>
Protection: <ok / gaps>
Retention and user rights: <ok / gaps>
Breach plan: yes/no
```

BLOCK when sensitive data is collected without consent or without access control, or
when personal data is visible to other users. Write the data map summary and the
retention periods in `DECISIONS.md`.
