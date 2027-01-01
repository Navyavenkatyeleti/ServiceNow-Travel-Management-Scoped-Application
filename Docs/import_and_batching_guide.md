# Update Set Import, Export & Batching Guide

This guide explains how to safely create, bundle, export, and import the **Travel Management** scoped application Update Set batches on a ServiceNow Personal Developer Instance (PDI):

* **`TM_S1_Batch_v1.xml`** — Sprint 1: Data model, RBAC roles, scripted ACLs, form layout, UI Policy, navigation, seed data
* **`TM_S2_Batch_v1.xml`** — Sprint 2: Date/cost validation, custom integer states, Flow Designer approvals, rejection comments BR, 24h SLA, email notifications
* **`TM_S3_Batch_v1.xml`** — Sprint 3: Service Portal Record Producer, Catalog UI Policy, empty-Manager fallback, Platform Analytics visualizations & Dashboard

---

## ⚠️ Golden Rule: Always Check Your Application Scope

Before creating **any** Update Set or importing XMLs, confirm your top-right **Application Picker** (globe icon) is set to **`Travel Management`**—never **`Global`**.

* An Update Set's **Application** field is **locked on save** and cannot be changed afterward.
* If you accidentally create an Update Set in `Global`:
  1. Switch your Application Picker to **`Travel Management`** and create a fresh Update Set with the correct name.
  2. Open the accidental `Global` Update Set and check its **Customer Updates** tab.
  3. If it is empty (`0` records), set **State** to **`Ignore`**.
  4. If it already captured records, open each Customer Update record, change its **Update set** reference field to your new **`Travel Management`** Update Set, and click **Update**.

---

## Part 1: Bundling Story Update Sets into a Parent Batch (Exporting)

Use this workflow at the end of each sprint to keep your repository clean and deployment-ready.

1. Confirm every story-level Update Set in the sprint shows **`State = Complete`**.
   * *Example (Sprint 3):* `TM_S3_US301_RecordProducer_v1`, `TM_S3_US302_Reports_v1`, `TM_S3_US303_Dashboard_v1`.
2. Navigate to **All > System Update Sets > Local Update Sets** and click **New**.
   * **Name:** `TM_S3_Batch_v1` *(or `TM_S1_Batch_v1` / `TM_S2_Batch_v1`)*
   * **Application:** *(auto-fills as `Travel Management`)*
   * **State:** `In progress`
   * Click **Submit** *(do **not** click Submit and Make Current)*.
3. Open each completed story Update Set one by one, set its **`Parent`** field to the batch Update Set (e.g., `TM_S3_Batch_v1`), and click **Update**.
4. Open the parent batch record and verify all child Update Sets appear in the **Child Update Sets** related list at the bottom.
5. Change the parent batch's **State** from `In progress` to **`Complete`** and click **Save**.
6. Under **Related Links**, click **`Export Update Set Batch to XML`**.
   * This downloads a single `.xml` file containing the parent batch **plus** every linked child Update Set.
7. Set your top-right Update Set picker back to **`Default`**.

---

## Part 2: Importing & Committing Batch XMLs on a Fresh PDI

Follow the exact sprint order (**Sprint 1 → Sprint 2 → Sprint 3**) so dependent tables, fields, and integer state choices exist before workflows and analytics load.

### Prerequisites
* A free ServiceNow PDI with **`admin`** access.
* The three exported XML files from the repository's `update-sets/` folder.

### Step-by-Step Import
1. **Upload the XML file:**
   * Navigate to **All > System Update Sets > Retrieved Update Sets**.
   * Under **Related Links**, click **`Import Update Set from XML`**.
   * Choose `TM_S1_Batch_v1.xml` and click **Upload**.
2. **Verify the Batch Hierarchy:**
   * In **Retrieved Update Sets**, click **`TM_S1_Batch_v1`**.
   * Confirm its **State** is **`Loaded`** and its child Update Sets appear under the **Child Update Sets** related list.
3. **Preview the Update Set Batch:**
   * Click **`Preview Update Set Batch`** (Related Links / UI Action).
   * Wait for ServiceNow to check for missing references or collisions.
4. **Resolve Preview Problems (if any):**
   * Open the **Update Set Preview Problems** tab at the bottom.
   * For scoped table/field references from another PDI, verify the scoped application prefix matches your instance. Do not blindly skip missing `Travel Request` or `Travel Expense` table errors—resolve them in order starting from Sprint 1.
5. **Commit the Update Set Batch:**
   * Once there are zero unresolved errors, click **`Commit Update Set Batch`**.
   * Confirm the parent batch and all child Update Sets show **`State = Committed`**.
6. **Repeat for Sprint 2 and Sprint 3:**
   * Repeat Steps 1–5 for **`TM_S2_Batch_v1.xml`**, then **`TM_S3_Batch_v1.xml`**.

---

## Part 3: Post-Import Verification Checklist

After committing all three batches, run these quick checks on your PDI:

- [ ] **Application Scope:** `Travel Management` appears in the Application Picker and navigation menu.
- [ ] **Data Model & ACLs (S1):** `Travel Request` extends `Task`; `Travel Expense` shows in the related list; non-admin users only see expenses linked to requests they opened.
- [ ] **Validation & States (S2):** Custom states (`10`–`15`) appear on `Travel Request`; returning earlier than departing is blocked by the Before Business Rule.
- [ ] **Approval Flow & Fallback (S2/S3):** `Travel Request Approval Flow` is **Active**; submitting with a blank `Manager` routes to `Travel Approvers` instead of auto-rejecting.
- [ ] **Rejection Comments & SLA (S2):** Rejecting a Travel Request approval with blank comments is blocked; entering `Pending Approval` attaches `Travel Request Approval - 24h`.
- [ ] **Portal & Analytics (S3):** `/sp` shows **`Submit a Travel Request`** with `Domestic`/`International` choices; `Estimated Cost > 500` makes `Business Justification` mandatory; **`Travel Manager Dashboard`** renders all 3 visualizations.

---

## Repository Hygiene Tips

* **Sanitize before pushing:** Open exported `.xml` files in a text editor before committing to GitHub and verify no personal email addresses, instance URLs, or accidental `Global` records slipped into the batch.
* **Document your PDI release:** Note which ServiceNow release family (e.g., Yokohama / Zurich / Australia) you built on so freshers understand why **Platform Analytics > Library > Data Visualizations** appears instead of classic `Reports > Create New`.