/**
 * Script: cs_catalog_cost_mandatory.js
 * Record Type: Catalog Client Script (onChange)
 * Record Producer: Submit a Travel Request
 * UI Type: All (Desktop + Service Portal /sp)
 * Variable Name: estimated_cost
 * Purpose: Fallback numeric check for US-301 if estimated_cost is configured
 *          as Single Line Text instead of Price/Integer.
 */
function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading) {
        return;
    }

    var cost = parseFloat(newValue);
    var isOverThreshold = !isNaN(cost) && cost > 500;

    g_form.setMandatory('business_justification', isOverThreshold);
}
