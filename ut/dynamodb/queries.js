const assert = require('assert');
const _ = require('lodash');

exports.allVehicles = items => items.filter(s$ => s$.type === 'TRANSPORTATION#VEHICLE');

exports['scheduled.resource'] = function(items, { resourceId, startTs, endTs }) {
	assert(_.isString(resourceId), `resourceId is required`);
	assert(_.isNumber(startTs), `named query "scheduled.resource" required startTs parameter`);
	
	return items.filter(i => {
		if (i.resourceId !== resourceId) return;

		if (!i.startTs || i.startTs < startTs || i.startTs > endTs) return;

		return true;
	})
}

exports['scheduled.recurring'] = function(items, { resourceId, startTs, endTs }) {
	assert(resourceId, `query (name=scheduled.recurring) missing required parameter (name=resourceId)`);
	assert(startTs, `query (name=scheduled.recurring) missing required parameter (name=startTs)`);
	assert(endTs, `query (name=scheduled.recurring) missing required parameter (name=endTs)`);

	return items.filter(s$ => {
		return s$.recurringEndDate
				&& s$.status !== 'CANCELED'
				&& s$.resourceId === resourceId
				// && s$.startTs >= startTs
				// && s$.endTs <= endTs
	});
}

