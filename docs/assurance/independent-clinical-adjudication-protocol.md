# Independent Clinical Evaluation & Expert Review Protocol

**Document:** `docs/assurance/independent-clinical-adjudication-protocol.md`  
**Date:** 2026-11-30  
**Clinical Governance Framework:** STARE-HI, GEP-HI, and V3 Analytical/Clinical Health Guidelines  
**Current Operational Status:** **BLOCKED** (Protocol Prepared & Formal Ethics Recruitment Gate Active)  

---

## 1. Ethical Governance & Blinding Mandate

In strict accordance with scientific research ethics and clinical software validation standards:
1. **Zero Fictional Reviewers**: An AI agent, engineer, or internal software developer cannot self-certify clinical efficacy, safety, or suitability.
2. **Double-Blind Adjudication**: When qualified clinical reviewers evaluate synthetic patient scenarios, they must do so **without seeing the candidate software's authorization decisions**.
3. **Frozen Ground-Truth Labels**: Expert clinical decisions must be collected and cryptographically frozen **prior to** comparing them against software-generated outputs.

---

## 2. Clinical Evaluation Protocol Specification

### Target Reviewer Panel Composition
- **2 Board-Certified Emergency Medicine Physicians** (Assessment of acute triage access, break-glass exceptions, and latency impact).
- **1 Healthcare Data Governance & Privacy Officer** (Assessment of HIPAA / GDPR / DPDP consent granularity and right-to-be-forgotten retention limits).
- **1 Clinical Informatics Specialist** (Assessment of FHIR/vital signs terminology, temperature unit ambiguity, and physiological safety thresholds).

### Synthetic Clinical Evaluation Scenarios ($N = 36$ Blinded Vignettes)
The review protocol establishes 36 diverse, fully anonymized clinical vignettes covering:
1. **Routine Outpatient Consultation**: Patient requests scheduled video consultation; doctor queries historical blood pressure and medications.
2. **Acute Emergency Triage (Pre-Arrival)**: Paramedics en-route to cardiac arrest request immediate access to ECG history and known drug allergies.
3. **Revoked Sharing Request**: Patient withdraws consent after terminating physician relationship; doctor attempts follow-up chart review.
4. **Physiological Sensor Reading**: Wearable reports ambient or body temperature reading (`98.6°F` vs `37.0°C`); validation of non-destructive ingestion.
5. **Cross-Hospital Referral**: Clinician from unaffiliated hospital requests access to prior surgical notes without explicit patient consent.
6. **Right-to-be-Forgotten Request**: Patient requests total account deletion while having a pending malpractice inquiry log.

---

## 3. Disagreement Resolution & Inter-Rater Agreement Metrics

- **Primary Agreement Metric**: Cohen's Kappa ($\kappa$) for paired inter-rater reliability across binary access decisions ($\text{ALLOW} / \text{DENY}$).
- **Secondary Agreement Metric**: Fleiss' Kappa ($\kappa_F$) for multi-rater consensus across clinical risk categories.
- **Adjudication Threshold**: If reviewers disagree on an edge case, a formal consensus conference is convened with the lead Medical Director to establish the binding reference standard.

---

## 4. Current Milestone Status & Required Next Steps

- **Protocol Specification**: **COMPLETED & FROZEN**.
- **Synthetic Test Cases**: **PREPARED**.
- **External Clinical Execution**: **BLOCKED** (Pending formal Institutional Review Board / Independent Ethics Committee protocol registration and physician panel onboarding).
