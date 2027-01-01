# Troubleshooting Guide — Travel Management Scoped App

This guide covers the most common issues freshers run into while building or testing **Sprints 1–3** of the **Travel Management** scoped application on a Personal Developer Instance (PDI).

---

## 1. Update Set Created in `Global` Instead of `Travel Management`

**Symptom:** A scope mismatch banner appears (e.g., *"This record is in the Global application, but Travel Management is the current application"*), or your Update Set's **Application** field shows `Global`.

**Why it happens:** ServiceNow locks an Update Set's **Application** scope the moment it is saved.

**Fix:**
1. Switch your top-right **Application Picker** (globe icon) to **`Travel Management`**.
2. Go to **All > System Update Sets > Local Update Sets**, click **New**, recreate the Update Set inside the **`Travel Management`** scope, and click **Submit and Make Current**.
3. Open the accidental **`Global`** Update Set and check its **Customer Updates** tab:
   * If it is empty (`0` records), set **State** to **`Ignore`**.
   * If it already captured records, open each Customer Update record, change its **Update set** reference field to your new **`Travel Management`** Update Set, and click **Update**.

---

## 2. Travel Request Goes Straight to `Rejected` on Submit

**Symptom:** Submitting a Travel Request (from the back-end form or `/sp` Record Producer) immediately flips **State** to **`Rejected`** without waiting for an approver.

**Why it happens:** Your **US-202 Flow Designer Approval Flow** checks **`Opened by -> Manager`**. If the requesting user has a blank **Manager** field in `sys_user`, the Level 1 **Ask for Approval** action skips/auto-rejects and drops into the `Else` branch.

**Fix:**
1. Go to **All > Process Automation > Flow Designer**, open **`Travel Request Approval Flow`**, and check the latest record under the **Executions** tab to confirm it hit the Level 1 rejection path.
2. Open the **`Opened by`** user in `sys_user` and verify their **`Manager`** field.
3. Ensure your **US-202** flow includes the **Manager is Empty** fallback check:
   * Right after **Step 1 (`Update Record -> State = Pending Approval`)**, add **Flow Logic > If** checking `Trigger > Travel Request Record > Opened by > Manager` **is empty**.
   * Route empty-manager requests to **`Travel Approvers`** instead of auto-rejecting.
   * Click **Save** and **Activate**.

---

## 3. `Travel Type` Dropdown Is Empty in the Record Producer

**Symptom:** When opening **`Submit a Travel Request`** in `/sp` or **Try It**, the **`Travel Type`** Select Box shows no options.

**Why it happens:** Mapping a Record Producer variable to the `travel_type` field on **Travel Request** does **not** automatically copy over the table's choices.

**Fix (Option A — Fastest):**
1. Open the **`travel_type`** Variable record on your Record Producer.
2. In the **Question Choices** related list, add **`Domestic`** (`Order: 100`) and **`International`** (`Order: 200`), matching the exact backend values on your **Travel Request** table.

**Fix (Option B — Auto-Synced with Table):**
1. Change the variable **Type** from **`Select Box`** to **`Lookup Select Box`**.
2. Under **Type Specifications**, set:
   * **Lookup from table:** `Choice [sys_choice]`
   * **Lookup value field:** `Value`
   * **Lookup label field(s):** `label`
   * **Reference qualifier:** `name=x_<scope>_travel_request^element=travel_type^inactive=false`

---

## 4. Catalog UI Policy (`Estimated Cost > 500`) Not Firing in `/sp`

**Symptom:** Typing `750` into **Estimated Cost** on the Record Producer does not make **Business Justification** mandatory in the Service Portal.

**Why it happens:** Either **UI Type** is set to `Desktop` instead of `All`, or `estimated_cost` is configured as **`Single Line Text`** (which causes alphabetical rather than numeric comparison).

**Fix:**
1. Open your **Catalog UI Policy** (`Require Business Justification for Cost > 500`) and verify:
   * **Active:** Checked (`true`)
   * **UI Type:** **`All`**
   * **Applies on a Catalog Item view:** Checked (`true`)
   * **On load:** Checked (`true`)
   * **Reverse if false:** Checked (`true`)
2. Check the **Catalog UI Policy Action** for `business_justification` has **Mandatory = `True`**.
3. Confirm **`estimated_cost`** is a **`Price`** or **`Integer`** variable. If keeping it as **`Single Line Text`**, disable the Catalog UI Policy and use an **`onChange` Catalog Client Script** (`UI Type: All`):
   ```javascript
   function onChange(control, oldValue, newValue, isLoading) {
       if (isLoading) return;
       var cost = parseFloat(newValue);
       g_form.setMandatory('business_justification', !isNaN(cost) && cost > 500);
   }
   ```
4. Hard-refresh `/sp` (`Ctrl+Shift+R` / `Cmd+Shift+R`) and **click outside** the **Estimated Cost** field (blur/tab out) to trigger evaluation.

---

## 5. `Reports > Create New` Is Missing in the PDI

**Symptom:** You cannot find **All > Reports > Create New** in the Application Navigator while building **US-302**.

**Why it happens:** Newer ServiceNow releases (such as Yokohama, Zurich, and Australia PDIs) hide classic Report Designer in favor of **Platform Analytics**.

**Fix:**
* **Recommended (Modern UI):** Navigate to **All > Platform Analytics > Library > Data Visualizations** and click **Create new visualization** to build the 3 US-302 charts and add them to **Platform Analytics > Dashboards**.
* **Classic Report Designer Fallback:** Type **`sys_report.list`** in the **All** filter navigator search bar, press **Enter**, and click **New**.

---

## 6. Rejection with Blank Comments Still Saves (`US-203`)

**Symptom:** Rejecting a Travel Request approval with empty **Comments** succeeds instead of showing a red error banner.

**Fix:**
1. Open **Require Travel Rejection Comments** on `Approval [sysapproval_approver]`.
2. Confirm **When** = `before`, **Update** = checked (`true`), and **Filter Conditions** = `State changes to Rejected`.
3. Verify the table name inside the script matches your exact scoped **Travel Request** backend name (replace `'x_your_scope_travel_request'` with your actual table name).