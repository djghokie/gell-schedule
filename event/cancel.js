const assert = require('assert');

const validate = require('gell-session/validate');

/**
 * Cancels an event
 * 
 * WIP: this should use the workflow abstraction
 * 
 * WIP: should this recursively apply to sessions with parentId===sessionId?
 * 	- or just query conferenceId?
 * 
 * WIP: this should be combined with end event
 * 
 * @param {*} event 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { params={}, context={}, deps } = event;
	
	const { updateOperation='session.cancel' } = params;

	const { target_, $txn } = context;
	assert(target_, 'target_ session is required');

	target_.set('status', 'CANCELED');

	if ($txn) $txn.next({ name: updateOperation, key: target_ });

	return target_;
}
