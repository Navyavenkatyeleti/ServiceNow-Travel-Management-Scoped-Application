# Fresher Sprint Playbook — Travel Management Scoped App

Welcome to the **Travel Management Scoped App** hands-on lab. This workbook walks you step-by-step through building a complete, enterprise-style ServiceNow scoped application across **3 Agile Sprints** on a free Personal Developer Instance (PDI).

---

## Prerequisites

* A free **ServiceNow Personal Developer Instance (PDI)** with `admin` access.
* Basic familiarity with the **Application Scope Picker**, **ServiceNow Studio**, **Flow Designer**, and **Service Portal (`/sp`)**.
* Throughout this guide, replace `x_<scope>_travel_request` with your own auto-generated scoped table name.

> **Golden Rule:** Always verify your top-right **Application Picker** (globe icon) is set to **`Travel Management`**—never **`Global`**—before creating any Update Set.

---

## Sprint Overview

| Sprint | Batch Update Set | Core Focus | Deliverables |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | `TM_S1_Batch_v1` | Foundation, Data Model & Security | Scoped App, Tables, RBAC, Scripted ACL, Form Layout, UI Policy, Navigation, Seed Data |
| **Sprint 2** | `TM_S2_Batch_v1` | Workflow, Policy Validation & SLAs | US-201 Validation, Custom States, US-202 Flow Designer, US-203 Rejection Comments BR, US-204 SLA, US-205 Email |
| **Sprint 3** | `TM_S3_Batch_v1` | Portal Intake & Platform Analytics | US-301 Record Producer & Catalog UI Policy, US-302 Data Visualizations, US-303 Dashboard |

---

## Sprint 1: Foundation, Data Model & Security (`TM_S1_Batch_v1`)

**Goal:** Build the scoped application tables, role-based access control (RBAC), fail-closed record security, user interface layout, and test data.

### 1. Application Setup & Tables
1. Open **ServiceNow Studio** and create a new Scoped Application named **`Travel Management`**.
2. Create the **`Travel Request`** table extending **`Task`** (inherits numbering, activity stream, assignment, approvals, and SLA capabilities).
   * Add fields: `destination` (String), `travel_type` (Choice: `Domestic`, `International`), `departure_date` (Date), `return_date` (Date), `estimated_cost` (Currency / Decimal), `business_justification` (String / Multi-line).
3. Create the **`Travel Expense`** child table with a Reference field **`travel_request`** pointing to **`Travel Request`**.

### 2. RBAC Roles & Scripted ACL
1. Create three scoped roles: `travel_user`, `travel_approver`, and `travel_admin`.
2. Configure table/field ACLs by role.
3. Add a **Scripted ACL** on **`Travel Expense`** using a fail-closed IIFE pattern so requesters can only access expenses linked to Travel Requests they opened:
   ```javascript
   (function() {
       var TR = current.travel_request;
       if (TR.nil()) {
           return false;
       }
       return TR.opened_by == gs.getUserID();
   })();
   ```

### 3. Form Layout, UI Policy, Navigation & Seed Data
1. Configure the **`Travel Request`** form layout and add related lists for **`Travel Expenses`**, **`Approvers`**, and **`Task SLAs`**.
2. Create a **UI Policy** on **`Travel Request`** that makes `business_justification` **mandatory** when `estimated_cost > 500`.
3. Create the **`Travel Management`** application menu with modules (*Create New*, *Travel Requests*).
4. Insert sample Travel Request and Travel Expense records (seed data) to verify ACLs and UI Policies.

### Definition of Done (Sprint 1)
* [ ] Non-admin users can only view/edit expenses tied to their own Travel Requests.
* [ ] `estimated_cost > 500` makes `business_justification` mandatory.
* [ ] All Sprint 1 story Update Sets are marked **Complete**, linked under **`TM_S1_Batch_v1`**, and exported to XML.

---

## Sprint 2: Workflow, Policy Validation & SLAs (`TM_S2_Batch_v1`)

**Goal:** Automate policy enforcement, multi-level approvals, rejection comment requirements, 24-hour SLA tracking, and outbound status notifications.

### US-201: Date & Cost Policy Validation (`TM_S2_US201_Validation_v1`)
1. Create a **Before Business Rule** (`Validate Travel Dates`) on `Insert` and `Update` using `GlideDateTime` to abort saving (`current.setAbortAction(true)`) if `return_date < departure_date` or `estimated_cost < 0`.
2. Create an **onChange Client Script** (`Warn on High Estimated Cost`) to display an info message when `estimated_cost > 1000`, alerting the requester that secondary approval is required.

### Custom Travel Request States (`sys_choice`)
Configure integer-backed choice overrides on **`Travel Request`** (`task.state`) so custom states remain isolated from parent `Task`:
* `Draft` = `10`
* `Submitted` = `11`
* `Pending Approval` = `12`
* `Approved` = `13`
* `Rejected` = `14`
* `Cancelled` = `15`

### US-202: Multi-Level Approval Flow (`TM_S2_US202_ApprovalFlow_v1`)
1. Open **Flow Designer** and create **`Travel Request Approval Flow`** (**Run As:** `System User`).
2. **Trigger:** `Travel Request` Created or Updated where `State is Submitted` (*For each unique change*).
3. **Step 1 — Update Record:** Set `State` = `Pending Approval` (`12`).
4. **Step 2 — Empty-Manager Fallback (`If`):**
   * Condition: `Trigger > Travel Request Record > Opened by > Manager` **is empty**.
   * Add **Ask for Approval** routed to the **`Travel Approvers`** group.
   * If approved → `State = Approved`; Else → `State = Rejected`.
5. **Step 3 — Standard Multi-Level Path (`Else`):**
   * Add Level 1 **Ask for Approval** to `Opened by > Manager`.
   * If Level 1 is **Approved** AND (`Travel Type = International` OR `Estimated Cost > 1000`):
     * Route Level 2 **Ask for Approval** to **`Travel Approvers`**. Set `State` to `Approved` or `Rejected` based on outcome.
   * Else (Domestic & ≤ `$1,000`): Set `State = Approved`.
   * If Level 1 is **Rejected**: Set `State = Rejected`.
6. Click **Save** and **Activate**.

### US-203: Require Travel Rejection Comments (`TM_S2_US203_RejectionComments_v1`)
1. In **ServiceNow Studio**, create a **Business Rule** named **`Require Travel Rejection Comments`** on **`Approval [sysapproval_approver]`**.
2. Set **When:** `before`, **Order:** `100`, **Update:** checked (`true`), **Advanced:** checked (`true`).
3. **Filter Conditions:** `State changes to Rejected`.
4. **Script (Advanced tab):**
   ```javascript
   (function executeRule(current, previous /*null when async*/) {
       var targetClass = current.sysapproval.sys_class_name;
       if (targetClass == 'x_<scope>_travel_request' && current.comments.nil()) {
           gs.addErrorMessage('Please provide a reason in the Comments field before rejecting this Travel Request.');
           current.setAbortAction(true);
       }
   })(current, previous);
   ```

### US-204: 24-Hour Approval SLA (`TM_S2_US204_ApprovalSLA_v1`)
1. Go to **All > Service Level Management > SLA > SLA Definitions** and click **New**.
2. Set **Name:** `Travel Request Approval - 24h`, **Type:** `SLA`, **Target:** `Response`, **Table:** `Travel Request`, **Duration type:** `User specified duration`, **Duration:** `1 Days (00:00:00)`.
3. **Start condition:** `State is Pending Approval` (*When to cancel:* Start conditions are not met).
4. **Stop condition:** `State is one of Approved, Rejected, Cancelled`.
5. Add **`Task SLA -> Task`** to the Travel Request form via **Configure > Related Lists**.

### US-205: Automated Email Notifications (`TM_S2_US205_Notifications_v1`)
1. Create a **Notification** named **`Travel Request Status Update`** on **`Travel Request`**.
2. **When to send:** `Record inserted or updated` with condition `State changes to Approved OR State changes to Rejected`.
3. **Who will receive:** Check **`Opened by`**.
4. **Subject:** `Update on your Travel Request: ${number} (${state})`
5. **Message HTML:** Include `${opened_by.first_name}`, `${number}`, `${destination}`, `${state}`, `${estimated_cost}`, and `${travel_type}`.

### Definition of Done (Sprint 2)
* [ ] Invalid dates and negative costs are blocked on save.
* [ ] Blank rejection comments abort the save on `sysapproval_approver`.
* [ ] Entering `Pending Approval` attaches `Travel Request Approval - 24h` as `In progress`.
* [ ] Approvals/rejections queue outbound mail in **System Mailboxes > Outbound > Outbox**.
* [ ] All Sprint 2 Update Sets are marked **Complete**, linked under **`TM_S2_Batch_v1`**, and exported to XML.

---

## Sprint 3: Self-Service Portal & Platform Analytics (`TM_S3_Batch_v1`)

**Goal:** Give employees a guided Service Portal intake form and equip managers with live Platform Analytics visualizations and a shared dashboard.

### US-301: Record Producer & Catalog UI Policy (`TM_S3_US301_RecordProducer_v1`)
1. Go to **All > Service Catalog > Catalog Definitions > Record Producers** and click **New**.
2. Set **Name:** `Submit a Travel Request`, **Table name:** `Travel Request`, **Catalog:** `Service Catalog`.
3. Add 6 mapped variables: `destination`, `travel_type` (`Select Box` with Question Choices `Domestic` / `International`, or `Lookup Select Box`), `departure_date`, `return_date`, `estimated_cost` (`Price` or `Integer`), and `business_justification`.
4. Add this line to the Record Producer **Script** tab:
   ```javascript
   current.state = 11; // Sets State to Submitted (matches custom integer choice value)
   ```
5. Create a **Catalog UI Policy** (`Require Business Justification for Cost > 500`):
   * **UI Type:** `All` | **On load:** checked | **Reverse if false:** checked | **Applies on a Catalog Item view:** checked
   * **Condition:** `estimated_cost greater than 500`
   * **UI Policy Action:** `business_justification` → **Mandatory = `True`**

### US-302: Platform Analytics Data Visualizations (`TM_S3_US302_Reports_v1`)
Go to **All > Platform Analytics > Library > Data Visualizations** and create three saved visualizations:

| Title | Type | Data Source & Filter | Metric & Group By |
| :--- | :--- | :--- | :--- |
| **`Travel Requests by State`** | Donut | `Travel Request` | Count grouped by `State` |
| **`Estimated Cost by Travel Type`** | Vertical Bar | `Travel Request` | Sum of `Estimated Cost` grouped by `Travel Type` |
| **`Travel Approval SLA Status`** | Donut | `Task SLA [task_sla]` (`SLA definition = Travel Request Approval - 24h`) | Count grouped by `Stage` |

### US-303: Travel Manager Dashboard (`TM_S3_US303_Dashboard_v1`)
1. Go to **All > Platform Analytics > Dashboards** and click **Create new dashboard**.
2. Name it **`Travel Manager Dashboard`**.
3. Click **Add new element > Saved visualization** and add all three US-302 visualizations. Save the layout.
4. Click **Share** and grant `travel_approver` and `travel_admin` **`Can view`** access (and **`Can edit`** for admins if desired).

### Definition of Done (Sprint 3)
* [ ] `/sp` submission sets `State = 11` and triggers the US-202 Approval Flow.
* [ ] `estimated_cost > 500` makes `business_justification` mandatory in `/sp`.
* [ ] Blank-manager requesters route to **`Travel Approvers`** instead of auto-rejecting.
* [ ] **`Travel Manager Dashboard`** renders all 3 live Platform Analytics visualizations.
* [ ] All Sprint 3 Update Sets are marked **Complete**, linked under **`TM_S3_Batch_v1`**, and exported to XML.