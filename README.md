# ServiceNow Travel Management — Scoped Application

A custom **ServiceNow Scoped Application** built on a Personal Developer Instance (PDI) to digitize employee travel requests, expense tracking, policy enforcement, and multi-level approvals.

Designed and delivered iteratively across **Sprint 1 (Foundation & Security)** and **Sprint 2 (Workflow & Policy Automation)** using Agile user stories and batched Update Sets.

---

## Architecture & Scope Overview

* **Application Name:** Travel Management (Scoped App)
* **Update Set Batches:**
  * `TM_S1_Batch_v1` — Data model, RBAC/ACLs, UI layout, UI Policy, app menu/modules
  * `TM_S2_Batch_v1` — Validations, custom states, Flow Designer approvals, rejection comments BR, 24h SLA, email notifications

```text
[Travel Request] (extends Task)  1 ──── *  [Travel Expense]
   │
   ├── RBAC & Scripted ACLs (fail-closed IIFE + dot-walking)
   ├── Custom Integer State Lifecycle (Draft → Submitted → Pending Approval → Approved/Rejected/Cancelled)
   ├── Policy Validation (Before BR + onChange Client Script)
   ├── Multi-Level Flow Designer Approval (Manager → Travel Approvers Group)
   ├── Rejection Comment Enforcement (Before BR on sysapproval_approver)
   ├── 24-Hour Approval SLA (Task SLA attached during Pending Approval)
   └── Automated Email Notifications (Approved / Rejected status updates)
