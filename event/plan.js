/**
 * WIP: initiate a scheduling session
 * 	- this might be renamed "initiate"
 */

const assert = require('assert');

const { materialize } = require('gell-session/domain/session');

exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, userId } = event;
	assert(deps, 'deps must be associated with event');
	assert(userId, 'userId is required');

	const { $persist } = await deps.resolve('$persist');

	const plan_ = materialize();
	plan_.set('initiatorId', userId);

	/**
	 * WIP: still hammering out the concept of a template
	 * 	- where would it be created?
	 * 	- should it be associated with the plan?
	 * 	- maybe the plan IS the template
	 */
	plan_.set('template', {
		title: "Future Tutoring Session",
		// duration: oneHour(),
		duration: 1000*60*60,
		type: "entheon#tutoring#virtual",  // WIP: spitballing here
	});

	/**
	 * WIP: this should initiate a planning Session
	 * 	- there should be some attribute that is set to "INITIATOR" (or SCHEDULE#INITIATOR)
	 * 		- "role"?
	 * 		- "stereotype"?
	 */

	await $persist.next(plan_);
	// await $persist.return();

	return plan_;
}
