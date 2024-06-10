const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

/**
 * Schedule a given session to repeat according to a recurring event schedule
 * 
 * NOTE: this adds attributes to the target session that are later used to generate recurring instances
 * 
 * WIP: need to come up with a more generalized scheme to define repeating events
 * 
 * WIP: re startTs
 * 	- should probably come from the target event
 * 		- but what about events that have not yet been scheduled?
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { params={}, context={} } = event;

	const { startTs, days, endDate, updateOperation='session.repeat' } = params;

	assert(startTs, 'startTs is required');
	assert(_.isArray(days) && days.length > 0, 'recurring days is required');
	assert(endDate && new Date(endDate), 'recurring endDate is required');

	const { target_, $txn } = context;
	assert(target_, 'target_ session is required');

	target_.set('recurringStartTs', startTs);
	target_.set('recurringDays', days);
	target_.set('recurringEndDate', endDate);

	if ($txn) $txn.next({ name: updateOperation, key: target_, startTs, days, endDate });

	return target_;
}
