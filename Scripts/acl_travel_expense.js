/**
 * Script: acl_travel_expense.js
 * Record Type: Access Control (ACL) - Scripted
 * Table: Travel Expense (x_<scope>_travel_expense)
 * Purpose: Fail-closed IIFE ACL ensuring users can only access Travel Expenses
 *          linked to Travel Requests they opened themselves.
 * Note: Replace field names if your scoped reference field differs.
 */
(function () {
    var travelRequest = current.travel_request;

    // Fail-closed: deny access if the parent Travel Request reference is empty
    if (travelRequest.nil()) {
        return false;
    }

    // Allow access only to the user who opened the parent Travel Request
    return travelRequest.opened_by == gs.getUserID();
})();
