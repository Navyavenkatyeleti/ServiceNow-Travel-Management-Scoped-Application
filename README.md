# ServiceNow Travel Management — Scoped Application

A custom **ServiceNow Scoped Application** built on a Personal Developer Instance (PDI) to digitize employee travel requests, expense tracking, policy enforcement, multi-level approvals, self-service portal intake, and operational analytics.

Delivered iteratively across **3 Agile Sprints** using isolated story-level Update Sets bundled into parent **Update Set Batches** (`TM_S1_Batch_v1`, `TM_S2_Batch_v1`, `TM_S3_Batch_v1`).

---

## Architecture & Scope Overview

* **Application Name:** Travel Management (Scoped App)
* **Update Set Batches:**
  * `TM_S1_Batch_v1` — Data model, RBAC/ACLs, UI layout, UI Policy, app menu/modules
  * `TM_S2_Batch_v1` — Validations, custom states, Flow Designer approvals, rejection comments BR, 24h SLA, email notifications
  * `TM_S3_Batch_v1` — Service Portal Record Producer, Catalog UI Policy, empty-Manager fallback logic, Platform Analytics visualizations & Dashboard

 ## Practice Lab & Documentation
- [Sprints Playbook (Sprints 1–3)](docs/SPRINTS_PLAYBOOK.md)
- [Import & Update Set Batching Guide](docs/IMPORT_AND_BATCHING.md)
- [Troubleshooting Guide](docs/TROUBLESHOOTING.md)

---
name: Lab Help / Stuck on a Sprint
about: Report a scope, ACL, Flow Designer, or Service Portal issue while practicing
title: "[Sprint X - US-XXX] Short summary of issue"
labels: question
---

- **PDI Release Family:** (e.g., Zurich / Yokohama / Australia)
- **Sprint & User Story:** (e.g., Sprint 3 – US-301)
- **Active Scope & Update Set:** (e.g., Travel Management / TM_S3_US301_RecordProducer_v1)
- **What happened vs. what you expected:**

---

```text
[Service Portal /sp] → Record Producer ("Submit a Travel Request") + Catalog UI Policy
        │
        ▼ (auto-sets State = Submitted [11])
[Travel Request] (extends Task)  1 ──── *  [Travel Expense]
   │
   ├── RBAC & Scripted ACLs (fail-closed IIFE + dot-walking)
   ├── Custom Integer State Lifecycle (Draft → Submitted → Pending Approval → Approved/Rejected/Cancelled)
   ├── Policy Validation (Before BR + onChange Client Script)
   ├── Resilient Multi-Level Flow Designer Approval (Empty-Manager Fallback → Manager → Travel Approvers)
   ├── Rejection Comment Enforcement (Before BR on sysapproval_approver)
   ├── 24-Hour Approval SLA (Task SLA attached during Pending Approval)
   ├── Automated Email Notifications (Approved / Rejected status updates)
   └── Platform Analytics (3 Data Visualizations → Travel Manager Dashboard)



- **PDI Release Family:** (e.g., Zurich / Yokohama / Australia)
- **Sprint & User Story:** (e.g., Sprint 3 – US-301)
- **Active Scope & Update Set:** (e.g., Travel Management / TM_S3_US301_RecordProducer_v1)
- **What happened vs. what you expected:**
