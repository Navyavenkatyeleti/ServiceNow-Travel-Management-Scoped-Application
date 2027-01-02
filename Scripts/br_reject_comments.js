/**
 * Script: br_reject_comments.js
 * Record Type: Business Rule (Before Update)
 * Table: Approval [sysapproval_approver]
 * Condition: State changes to Rejected
 * Purpose: Requires rejection comments specifically for Travel Request approvals (US-203)
 *          without affecting out-of-the-box Incident or Change approvals.
 * Note: Replace 'x_<scope>_travel_request' with your actual scoped table name.
 */
(function executeRule(current, previous /*null when async*/) {
    var TARGET_TABLE = 'x_<scope>_travel_request';

    // Limit enforcement strictly to Travel Request approvals
    if (current.sysapproval.sys_class_name != TARGET_TABLE) {
        return;
    }

    if (current.comments.nil()) {
        gs.addErrorMessage('Please provide a reason in Comments before rejecting a Travel Request.');
        current.setAbortAction(true);
    }
})(current, previous);
