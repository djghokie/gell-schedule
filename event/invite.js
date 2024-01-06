const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');
const validate = require('gell-session/validate');

const plan = require('../domain/plan');
const invitation = require('../domain/invitation');
const schedule = require('../event/schedule');

async function doInvite(resource_, plan_, params={}, deps) {
	const { $persist } = await deps.resolve('$persist');

	const invitation_ = invitation.materialize({
		parentId: plan_.id,
		conferenceId: plan_.get('conferenceId'),
		resourceId: resource_.get('id'),
	});
	invitation_.set("resource", resource_);

	const { context } = params;
	if (context !== undefined) materialize.all(context, invitation_);

	await $persist.next(invitation_).value;

	/**
	 * WIP: schedule the invitation
	 * 	- this saves the invitation again
	 * 		- could pass in flag
	 *		- could be solved by a $transaction implementation
	 */
	const startTs = params.startTs || plan_.get('startTs');
	const endTs = params.endTs || plan_.get('endTs');
	if (startTs) {
		await schedule.merge({
			target_: invitation_,
			source: {
				params: {
					startTs,
					endTs
				}
			},
			deps
		});
	}
	
	return invitation_;
}

/**
 * Initiates an INVITATION from an existing PLAN
 * 
 * WIP: probably not very useful as an action
 * 	- most library clients will want to materialize INVITATION
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	validate.basic(event);

	const { deps, user, params={} } = event;
	assert(deps, 'deps must be associated with event');
	assert(user, 'user is required');

	const { planKey, resourceId } = params;
	assert(planKey, 'planKey is required');
	assert(resourceId, 'resourceId is required');

	const { $lookup } = deps.resolve('$lookup', 'store');
	
	const plan$ = await $lookup.next(planKey).value;
	assert(plan$, `plan (${JSON.stringify(planKey)}) not found`);
	
	const resource_ = materialize.all({ id: resourceId });
	
	return doInvite(resource_, plan.materialize(plan$), params, deps);
}

/**
 * WIP: this doesn't really do anything useful
 * 	- sets up domain object
 * 	- schedues it
 * 	- calls save
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { deps, resource_, plan_, params={} } = event;
	assert(deps, 'deps must be associated with event');
	assert(resource_, 'resource_ is required');
	assert(plan_, 'plan_ is required');

	return doInvite(resource_, plan_, params, deps);
}
