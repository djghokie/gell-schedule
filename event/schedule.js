const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

const { add } = require('date-fns');

/**
 * Schedules a target session
 * 
 * Effect can be called for a variety of scenarios
 * 	- startTs only
 * 	- explicit startTs and endTs
 * 	- explicit startTs and duration
 * 
 * Target session can be persisted via update when supplying $txn
 * 	- default name of update operationis "session.schedule"
 * 
 * Additional notes
 * 	- duration parameter is given precendence of endTs parameter or duration target attribute
 * 	- duration parameter or target attribute can be in milliseconds or date-fns Duration format
 * 
 * WIP: potential optins
 * 	- schedule
 * 	- calendar
 * 	- scheduling of related invitations
 * 		- as attribute on target
 * 		- as stream passed through context
 * 
 * WIP: currently session.schedule named update requires endTs
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { params={}, context={} } = event;
	
	const { startTs, endTs, updateOperation='session.schedule' } = params;
	assert(_.isNumber(startTs), 'startTs is required');

	const { target_, $txn } = context;
	assert(target_, 'target_ session is required');

	target_.set('startTs', startTs);
	target_.set('updatedTs', Date.now());

	if (params.duration) var duration = params.duration;
	else {
		const d = target_.snapshotAttribute('duration');
		
		// NOTE: target may already derive endTs
		if (d && !target_.snapshotAttribute('endTs')) var duration = d;
	}

	if (duration) {
		const durationToAdd = _.isNumber(duration) ? { seconds: duration/1000 } : duration;
		target_.set('endTs', add(startTs, durationToAdd).getTime());
	} else {
		target_.set('endTs', endTs);
	}

	const derivedEnd = target_.snapshotAttribute('endTs');

	// WIP: see write comments; must derive key here until implemented in transaction
	if ($txn) {
		const key = target_.snapshotPartial(['type', 'id']);
		$txn.next({ name: updateOperation, key, startTs, endTs: derivedEnd });
	}

	return target_;
}
