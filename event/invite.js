const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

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
 * WIP: context allows arbitrary attributes to be stored with the invitation
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, user, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(user, 'user is required');
	assert(source, 'source is required');
	
	/**
	 * WIP: using key instead of id here
	 * 	- first time ive done this
	 * 	- makes action more flexible by supporting other types of keys
	 */
	const planKey = _.get(source, "params.planKey");
	assert(planKey, 'planKey is required');

	const resourceId = _.get(source, "params.resourceId");
	assert(resourceId, 'resourceId is required');

	const resource_ = materialize.all({ id: resourceId });

	const { $lookup } = await deps.resolve('$lookup');

	const plan$ = await $lookup.next(planKey).value;
	assert(plan$, `plan (${JSON.stringify(planKey)}) not found`);

	return doInvite(resource_, plan.materialize(plan$), source.params, deps);
}

exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps, resource_, plan_, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(resource_, 'resource_ is required');
	assert(plan_, 'plan_ is required');
	assert(source, 'source is required');

	return doInvite(resource_, plan_, source.params, deps);
}
