/**
 * WIP: placeholder for scheduling an event
 * 	- might want to come up with some name to differentiate between gell event and schedule event
*/

const assert = require('assert');
const _ = require('lodash');
const { v4: uuid } = require('uuid');

const materialize = require('gell/state/materialize');

const Timeline = require('../domain/timeline');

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

	const { planId, startTs, timeZone } = source.params || {};
	
	assert(planId, 'planId is required');
	assert(_.isNumber(startTs), 'startTs is required');

	const { $lookup, $persist } = await deps.resolve('$lookup', '$persist');

	const plan$ = await $lookup.next({ id: planId }).value;

	/**
	 * WIP: where does the template come from?
	 * 	- could be associated with the plan somehow
	 * 	- could be passed in as part of params?
	 * 	- for right now it is not required
	 */

	let template$ = _.get(source, 'template') || plan$.template || {};

	assert(plan$, 'plan session not found');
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
	// const event_ = materialize();
	const event_ = new Timeline(startTs);
	event_.set('id', uuid());
	event_.set('planId', planId);  // TODO: don't think this is needed anymore
	event_.set('parentId', planId);

	event_.set('_start', startTs);  // WIP: this is needed to derive the scheduleDate
	// // event_.set('end', startTs + duration);
	event_.set('title', title);
	event_.set('type', type);
	
	event_.set('timeZone', timeZone);
	event_.deriveFormattedAttribute('scheduleDate', '_start', 'yyyy-MM-dd');

	// // WIP: not sure if these should be here; probably in materialize instead
	event_.formattedDateAttribute('formatted', 'start', FORMAT);
	event_.formattedDateAttribute('formatted', 'end', FORMAT);

	const now = Date.now();
	event_.set('createdTs', now);
	event_.set('updatedTs', now);

	const context = _.get(source, "params.context");
	if (context !== undefined) materialize.all(context, event_);

	await $persist.next(event_.snapshot());

	return event_;
}