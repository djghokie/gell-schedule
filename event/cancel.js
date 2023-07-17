const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const validate = require('../gell-event/validate');

exports.action = async function(event) {
}

/**
 * Cancels a schedulable session
 * 
 * WIP: this should apply to PLANs, INVITATIONS, etc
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
	validate.validateEvent(event);

	const { deps, plan_, target_, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(target_, 'target_ is required');
	assert(source, 'source is required');

	const { $persist } = await deps.resolve('$persist');

	target_.set('status', 'CANCELED');

	const context = _.get(source, "params.context");
	if (context !== undefined) materialize.all(context, target_);

	await $persist.next(target_);

	return target_;
}
