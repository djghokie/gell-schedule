const assert = require('assert');

const invitation = require('../domain/invitation');

exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, userId } = event;
	assert(deps, 'deps must be associated with event');
	assert(userId, 'userId is required');

	const { $persist } = await deps.resolve('$persist');

	const invitation_ = invitation.materialize();

	await $persist.next(invitation_);

	return invitation_;
}
