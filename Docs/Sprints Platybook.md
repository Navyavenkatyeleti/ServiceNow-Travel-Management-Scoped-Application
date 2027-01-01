
# Fresher Sprint Workbook — Travel Management Scoped App

## Prerequisites
- Free ServiceNow Personal Developer Instance (PDI)
- Familiarity with Application Scope picker, Studio, Flow Designer, and Service Portal (`/sp`)
- Replace `x_<scope>_travel_request` with your generated scoped table name throughout

## Sprint 1: Foundation & Security (`TM_S1_Batch_v1`)
- **Goal:** Build `Travel Request` (extends `Task`), `Travel Expense`, RBAC roles, fail-closed ACLs, form/UI Policy, and seed data.
- **Done when:** Non-admin users only see permitted expenses; `Estimated Cost > 500` triggers justification rules.

## Sprint 2: Workflow, SLAs & Notifications (`TM_S2_Batch_v1`)
- **Goal:** Add date/cost validation, custom integer states (`10`–`15`), Flow Designer approvals, rejection-comment BR, 24h SLA, and email notifications.
- **Done when:** Blank rejection comments abort save; `Pending Approval` attaches `Task SLA`; approvals/rejections queue outbound mail.

## Sprint 3: Portal Intake & Platform Analytics (`TM_S3_Batch_v1`)
- **Goal:** Publish `Submit a Travel Request` Record Producer, Catalog UI Policy, empty-Manager fallback, 3 Data Visualizations, and `Travel Manager Dashboard`.
- **Done when:** `/sp` submission sets state `11`, routes blank-manager users to `Travel Approvers`, and renders all 3 charts on the dashboard.
