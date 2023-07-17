/**
 * WIP: placeholder for scheduling an event
 * 	- might want to come up with some name to differentiate between gell event and schedule event
 * 
 * WIP: perhaps should allow anything to be scheduled
 * 	- merge schedule attributes with a target
 * 	- target probably a session
 * 		- potentially other things
*/

const assert = require('assert');
const _ = require('lodash');

const materialize = require('gell/state/materialize');

const plan = require('../domain/plan');
const scheduledEvent = require('../domain/event');
const add = require('date-fns/add');

const FORMAT = 'yyyy-MM-dd HH:mm';

/**
 * WIP: how did this happen in for peak shuttle reservations?
 */
async function ps_reservation() {}

/**
 * NOTE: these were never implemented
 */
async function cl_session() {}

/**
 * NOTE: quasi implemented for on demand sessions
 */
async function ei_session() {}

async function doSchedule(event_, plan_, context, deps) {
	const { $persist } = await deps.resolve('$persist');

	event_.deriveFormattedAttribute('scheduleDate', '_start', 'yyyy-MM-dd');

	// // WIP: not sure if these should be here; probably in materialize instead
	event_.formattedDateAttribute('formatted', 'start', FORMAT);
	event_.formattedDateAttribute('formatted', 'end', FORMAT);

	const now = Date.now();
	event_.set('createdTs', now);
	event_.set('updatedTs', now);

	if (context !== undefined) materialize.all(context, event_);

	await $persist.next(event_.snapshot());

	return event_;
}

/**
 * WIP: how do you deal with time zones?
 * 	- in a calendaring app like Google Calendar, a time zone is associated with the event
 * 		- not sure this makes sense here
 * 	- seems like time zone should be somehow associated with the resource (invitee)
 * 		- or more appropriately the location of the resource
 * 
 * @param {*} event 
 * @returns 
 */
exports.action = async function(event) {
	assert(event, 'event is required');

	const { deps, source } = event;

	assert(deps, 'event must define deps');
	assert(source, 'event must define source');

	const { planKey, startTs, timeZone } = source.params || {};
	
	assert(planKey, 'planKey is required');
	assert(_.isNumber(startTs), 'startTs is required');

	const { $lookup } = await deps.resolve('$lookup');

	const plan$ = await $lookup.next(planKey).value;
	assert(plan$, `plan ${JSON.stringify(planKey)} not found`);

	/**
	 * WIP: where does the template come from?
	 * 	- could be associated with the plan somehow
	 * 	- could be passed in as part of params?
	 * 	- for right now it is not required
	 */
	const template$ = _.get(source, 'template') || plan$.template || {};
	assert(template$, 'catalog does not define template (id=?)');

	// should the date be in the future?
	assert(startTs > Date.now(), "startTs must be in the future");

	const { title, type, duration } = template$;

	/**
	 * WIP
	 * 	- conforms to date-fns interval
	 * 	- assumption: all scheduled events have an associated plan
	 * 		- or maybe a parent event?
	 */
	const event_ = scheduledEvent.materialize({
		startTs,
		parentId: plan$.id,
		conferenceId: plan$.conferenceId,
		type
	});

	event_.set('_start', startTs);  // WIP: this is needed to derive the scheduleDate
	// // event_.set('end', startTs + duration);
	event_.set('title', title);
	event_.set('timeZone', timeZone);

	const context = _.get(source, "params.context");

	return doSchedule(event_, plan.materialize(plan$), context, deps);
}

exports.effect = async function(event) {
	assert(event, 'event is required');

	const { deps, plan_, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(plan_, 'plan_ is required');
	assert(source, 'source is required');

	const { startTs, timeZone } = source.params || {};
	assert(_.isNumber(startTs), 'startTs is required');

	/**
	 * WIP: where does the template come from?
	 * 	- could be associated with the plan somehow
	 * 	- could be passed in as part of params?
	 * 	- for right now it is not required
	 */
	const template$ = _.get(source, 'template') || plan$.template || {};
	assert(template$, 'catalog does not define template (id=?)');

	// should the date be in the future?
	assert(startTs > Date.now(), "startTs must be in the future");

	const { title, type, duration } = template$;

	const event_ = scheduledEvent.materialize({
		startTs,
		parentId: plan_.id,
		conferenceId: plan_.get('conferenceId'),
		type
	});
	event_.set('_start', startTs);  // WIP: this is needed to derive the scheduleDate
	// // event_.set('end', startTs + duration);
	event_.set('title', title);
	event_.set('timeZone', timeZone);

	const context = _.get(source, "params.context");

	return doSchedule(event_, plan_, context, deps);
}

/**
 * Schedules an existing Session
 * 
 * WIP: address use case where existing Session (usually a plan) needs to be scheduled
 * 	- unclear if resource_ should be rewuired (for now it is optional)
 * 	- this might be the only use case
 * 		- action does this
 * 		- effect does this
 * 		- otherwise invite probably is used
 * 
 * @param {*} event 
 * @returns 
 */
exports.merge = async function(event) {
	assert(event, 'event is required');

	const { deps, plan_, target_, resource_, source } = event;
	assert(deps, 'deps must be associated with event');
	assert(target_, 'target_ is required');
	assert(source, 'source is required');

	const { startTs, endTs, duration, timeZone } = source.params || {};
	assert(_.isNumber(startTs), 'startTs is required');
	assert(_.isNumber(endTs) || _.isObjectLike(duration), 'endTs or duration required');

	const { $persist } = await deps.resolve('$persist');

	// target_.deriveFormattedAttribute('scheduleDate', '_start', 'yyyy-MM-dd');

	// // WIP: not sure if these should be here; probably in materialize instead
	// target_.formattedDateAttribute('formatted', 'start', FORMAT);
	// target_.formattedDateAttribute('formatted', 'end', FORMAT);

	// WIP: perform the merge
	materialize.all({
		startTs,
		timeZone
	}, target_);

	target_.set('endTs', endTs || add(startTs, duration).getTime());

	if (resource_) {
		target_.set("resource", resource_);
		target_.set("resourceId", resource_.get('id'));
	}

	const context = _.get(source, "params.context");
	if (context !== undefined) materialize.all(context, target_);

	await $persist.next(target_);

	return target_;

}