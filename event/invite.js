const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const plan = require('../domain/plan');
const invitation = require('../domain/invitation');

async function doInvite(plan_, context, deps) {
	const { $persist } = await deps.resolve('$persist');

	const invitation_ = invitation.materialize({
		parentId: plan_.id,
		conferenceId: plan_.get('conferenceId'),
	});

	if (context !== undefined) materialize.all(context, invitation_);

	await $persist.next(invitation_).value;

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

	const { $lookup } = await deps.resolve('$lookup');

	const plan$ = await $lookup.next(planKey).value;
	assert(plan$, `plan (${JSON.stringify(planKey)}) not found`);

	const context = _.get(source, "params.context");

	return doInvite(plan.materialize(plan$),context, deps);
}

exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps, plan_, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(plan_, 'plan_ is required');
	assert(source, 'source is required');

	const context = _.get(source, "params.context");

	return doInvite(plan_, context, deps);
}
