const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const invitation = require('../domain/invitation');

/**
 * WIP: context allows arbitrary attributes to be stored with the invitation
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, userId, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(userId, 'userId is required');
	assert(source, 'source is required');

	const { $persist } = await deps.resolve('$persist');

	const invitation_ = invitation.materialize();

	const context = _.get(source, "params.context");
	if (context !== undefined) materialize.all(context, invitation_);

	await $persist.next(invitation_).value;

	return invitation_;
}
