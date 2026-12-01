# 🎙️ Grama-Vani — Voice-First Public Grievance & RTI Assistant

**Grama-Vani** is a voice-first web application designed for rural and semi-urban citizens in India to file official **CPGRAMS Public Grievances** and **Right to Information (RTI)** applications simply by speaking in their native language—no reading, typing, or navigating complex government portals required.

🔗 **Live Demo:** [https://classy-sundae-c36705.netlify.app](https://classy-sundae-c36705.netlify.app)

<img width="1888" height="893" alt="Read me image" src="https://github.com/user-attachments/assets/086ac8a0-ba13-4d23-add5-8a02db34c63c" />


---

## 📌 The Problem

Filing an official grievance on portals like **CPGRAMS** or drafting an **RTI application** requires formal administrative language, exact department routing, and navigating English/official-Hindi web forms. Millions of citizens facing stalled pensions, ration card errors, or broken local infrastructure are forced to pay middlemen ₹500–₹2,000 just to draft a one-page complaint.

**Grama-Vani** bridges this gap by turning a natural spoken phone call (`1800-11-VANI`) into a structured, bilingual, ready-to-submit government petition in real time[cite: 1].

---

## ✨ Key Features

- **Multilingual Voice Interface:** Supports **Hindi (`hi-IN`)**, **Kannada (`kn-IN`)**, and **Marathi (`mr-IN`)**, along with code-mixed **Hinglish** and regional phonetic variations[cite: 1].
- **6-Stage Conversational State Machine:** Guides the caller step-by-step through `Greeting` → `Issue` → `Location` → `Identity` → `Confirm` → `Submitted`[cite: 1].
- **Live Government Portal & Audit Inspector:** Splits the screen between a citizen helpline simulator (left) and a real-time **Government of India CPGRAMS / RTI Registration Form** + **Canonical State JSON** viewer (right)[cite: 1].
- **Noise, Accent & Normalization Recovery:**
  - **Accent & Hinglish Normalization Audit:** Tracks phonetic and spoken-number conversions in real time[cite: 1].
  - **Test Noise (`0/3`) & Keypad Rescue:** Simulates noisy environments and falls back to tactile keypad options when audio confidence is low[cite: 1].
- **1-Click Demo Scenarios:** Built-in voice simulators for instant testing even in silent environments[cite: 1]:
  - *Scenario A:* Stalled Widow Pension[cite: 1]
  - *Scenario B:* Noisy Background + Correction[cite: 1]
  - *Scenario C:* RTI for PM-KISAN Installment[cite: 1]
- **Accessible Controls & Export:** Supports Push-to-Talk (`Boliye` / `Rukiye`), `Spacebar` shortcut, text fallback, **JSON Receipt** export, and **Official PDF / Print Receipt** generation[cite: 1].

---

## 🔄 How It Works

1. **Start Call:** Click **Start Call** (or pick a Demo Scenario) to initiate the `1800-11-VANI` helpline[cite: 1].
2. **Speak Naturally:** The citizen describes their problem aloud (e.g., a stalled widow pension or missing PM-KISAN installment)[cite: 1].
3. **Auto-Routing & Slot Filling:** The NLU engine classifies the track (`CPGRAMS` or `RTI`), maps the responsible department, and populates the bilingual form and canonical JSON state live[cite: 1].
4. **Voice Read-Back & Consent:** The operator reads back the summary for explicit verbal confirmation before locking the form[cite: 1].
5. **Receipt & Export:** Generates a tracking reference and unlocks **JSON Receipt** and **Download Official PDF / Print Receipt**[cite: 1].

---

## 🧩 Canonical State Schema

```json
{
  "callId": "CALL-1487",
  "state": "GREETING",
  "language": "hi-IN",
  "grievanceType": "CPGRAMS",
  "department": null,
  "applicantName": null,
  "village": null,
  "district": null,
  "contactNumber": null,
  "issueSummary": null,
  "retryCount": 0,
  "trackingId": null
}
