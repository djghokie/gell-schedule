/**
 * WIP: initiate a scheduling session
 * 	- this might be renamed "initiate"
 */

const assert = require('assert');
const _ = require('lodash');

const plan = require('../domain/plan');

const materialize = require('gell/state/materialize');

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

	const { deps, user, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(user, 'user is required');
	
	const parentId = _.get(source, 'params.parentId');
	const type = _.get(source, 'params.type');
	const template = _.get(source, 'params.template');  // WIP: lookup instead
	
	assert(parentId, 'parentId is required');

	// assert(template, 'no template found');  // WIP: not required for now

	const { $persist } = await deps.resolve('$persist');

	/**
	 * WIP: this should initiate a planning Session
	 * 	- there should be some attribute that is set to "INITIATOR" (or SCHEDULE#INITIATOR)
	 * 		- "role"?
	 * 		- "stereotype"?
	 */

	const plan_ = plan.materialize({
		parentId,
		type,
		initiatorId: user.id,
		template
	});

	const context = _.get(source, "params.context");

	if (context !== undefined) materialize.all(context, plan_);

	// await $persist.return();
	await $persist.next(plan_).value;

	return plan_;
}

/**
 * WIP: currently no difference between action and effect
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps, user, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(user, 'user is required');
	
	const parentId = _.get(source, 'params.parentId');
	const type = _.get(source, 'params.type');
	const template = _.get(source, 'params.template');  // WIP: lookup instead
	
	assert(parentId, 'parentId is required');

	// assert(template, 'no template found');  // WIP: not required for now

	const { $persist } = await deps.resolve('$persist');

	/**
	 * WIP: this should initiate a planning Session
	 * 	- there should be some attribute that is set to "INITIATOR" (or SCHEDULE#INITIATOR)
	 * 		- "role"?
	 * 		- "stereotype"?
	 */

	const plan_ = plan.materialize({
		parentId,
		type,
		initiatorId: user.id,
		template
	});

	const context = _.get(source, "params.context");

	if (context !== undefined) materialize.all(context, plan_);

	// await $persist.return();
	await $persist.next(plan_).value;

	return plan_;
}
