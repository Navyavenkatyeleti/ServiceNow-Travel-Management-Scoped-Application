/**
 * Script: br_validate_travel_dates.js
 * Record Type: Business Rule (Before Insert / Update)
 * Table: Travel Request (x_<scope>_travel_request)
 * Purpose: Server-side validation (US-201) blocking records where Return Date
 *          is earlier than Departure Date or Estimated Cost is negative.
 */
(function executeRule(current, previous /*null when async*/) {
    var depDate = new GlideDateTime(current.getValue('departure_date'));
    var retDate = new GlideDateTime(current.getValue('return_date'));

    if (!current.departure_date.nil() && !current.return_date.nil()) {
        if (retDate.before(depDate)) {
            gs.addErrorMessage('Return Date cannot be earlier than Departure Date.');
            current.setAbortAction(true);
            return;
        }
    }

    var estimatedCost = parseFloat(current.getValue('estimated_cost'));
    if (!isNaN(estimatedCost) && estimatedCost < 0) {
        gs.addErrorMessage('Estimated Cost cannot be a negative value.');
        current.setAbortAction(true);
    }
})(current, previous);
