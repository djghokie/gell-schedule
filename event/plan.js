/**
 * WIP: initiate a scheduling session
 * 	- this might be renamed "initiate"
 */

const assert = require('assert');
const _ = require('lodash');

const { materialize } = require('gell-session/domain/session');

/**
 * WIP: continue to flesh out template concept
 * 	- where would it be created?
 * 	- should it be associated with the plan?
 * 	- maybe the plan IS the template
 * 	- for now, it should be passed in as a param
 * 	- i think the ultimate plan should be to lookup the template from a catalog
 * 		- via $catalog future
 * 		- this would return catalog State
 * 		- State can then be projected as a "context"
 * 			- only capture attributes that should be stored in the database
 * 	- should it be required?
 * 		- probably not
 * 		- some plans will be ad hoc
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, userId, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(userId, 'userId is required');

	const template = _.get(source, 'params.template');  // WIP: lookup instead

	// assert(template, 'no template found');  // WIP: not required for now

	const { $persist } = await deps.resolve('$persist');

	const plan_ = materialize();
	plan_.set('initiatorId', userId);
	plan_.set('template', template);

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
