# STARE-HI & GEP-HI Clinical Health Software Evaluation Checklist

**Document:** `docs/assurance/stare-hi-gep-hi-checklist.md`  
**Date:** 2026-11-30  
**Frameworks:** STARE-HI (Statement on Reporting Evaluation Studies in Health Informatics), GEP-HI (Good Evaluation Practice in Health Informatics), and V3 Validation Framework (Biomarkers, Software & Wearables).

---

## 1. Context and Clinical Scope
- **System Description**: Cloud-native emergency healthcare assistance, hospital discovery, and patient-controlled clinical health records platform.
- **Target Audience**: Acute patients, pre-hospital responders, verified healthcare providers, and emergency coordination teams.
- **Clinical Governance Boundary**: The system is an emergency communication and health records coordination tool. It does NOT provide automated medical diagnoses or independent clinical dispatch decisions. In acute emergencies, patients are directed to call official public emergency dispatch services (112 / 911 / 108).

---

## 2. STARE-HI Evidential Audit

| Section | Evaluation Item | Implementation / Evidential Record | Status |
| :--- | :--- | :--- | :--- |
| **1. Title & Abstract** | Clear indication of software evaluation scope | Software assurance and multi-tenant access security study. | **PASS** |
| **2. Introduction** | Medical problem & motivation | Patient privacy risks and unauthorized clinical data sharing in emergency workflows. | **PASS** |
| **3. System Description**| Technical architecture & integration | Next.js 16 App Router, Supabase PostgreSQL 17.11, Row-Level Security, Google Routes v2. | **PASS** |
| **4. Study Context** | Organizational setting | Staging & simulated multi-tenant emergency medical setting. | **PASS** |
| **5. Study Design** | Quantitative verification design | Permutation matrix across synthetic personas and multi-tenant isolation scenarios. | **PASS** |
| **6. Outcome Measures** | Security & integrity metrics | False Allow Rate ($0.0\%$), False Deny Rate ($0.0\%$), Idempotency Deduplication ($100\%$). | **PASS** |
| **7. Clinical Review** | Independent medical practitioner review | Requires formal clinical review panel prior to prospective deployment. | **BLOCKED** |
| **8. Ethics & Consent** | Patient data protection and ethics approval | Research conducted with synthetic personas; real production user accounts untouched. | **PASS** |

---

## 3. V3 Validation Framework Breakdown
1. **Verification (V1 - Sensor & Software Architecture)**: **PASS**. Schema migration idempotency, RLS policy validation, and automated unit/integration suites pass with 100% success rate.
2. **Analytical Validation (V2 - Algorithm & Data Flow Accuracy)**: **PASS**. Zero data leakage between cross-tenant synthetic patients; immediate revocation of sharing permissions.
3. **Clinical Validation (V3 - Health Outcomes & Human Factors)**: **BLOCKED**. Not claimed as clinically validated until formal clinical partner studies and human practitioner reviews are completed.
