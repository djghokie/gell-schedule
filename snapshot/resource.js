/**
 * Get scheduled resources by date range
 * 
 * WIP: migrating from EI
 *  - tutor schedule for example
 *  - initial implementation parameters
 *      - resourceId
 *      - startTs
 *      - endTs
 *  - does it make sense to pass in date range?
 *      - perhaps that is a separate API
 *  - use calendar implementation?
 *      - allow for named calendars?
 *  - handle overlapping events
 *  - this is specific to resourceId
 *      - should also have APIs for type
 *  - make tenant aware?
 *  - potential parameters
 *      - status
 *      - overlap: (START, END, BOTH
 *      - type
 */

const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

const recurring = require('./recurring');
const scheduled = require('./scheduled');

/**
 * Return all scheduled sessions and repeating instances for a resource
 * 
 * WIP: should this be refactored to be an effect?
 * 
 * @param {*} event 
 * @returns 
 */
exports.api = async function(event) {
	validate.basic(event);

	const { deps, params={} } = event;

	const { resourceId, startTs, endTs } = params;
	assert(resourceId, `resourceId is required`);
	assert(startTs, `startTs is required`);

	if (endTs) var endTsi = parseInt(endTs);

	const scheduledEvent = {
		params: {
			resourceId,
			startTs: parseInt(startTs),
		},
		deps
	}
	scheduledEvent.params.endTs = endTsi;

	const snapshotEvents = [scheduled.effect(scheduledEvent)];

	if (!endTs || endTsi > Date.now()) {
		const recurringEvent = {
			params: {
				resourceId,
				startTs: parseInt(startTs),
				endTs: endTsi
			},
			deps
		}

		snapshotEvents.push(recurring.effect(recurringEvent));
	}

	const allEvents = await Promise.all(snapshotEvents);
	const flattened = [].concat(...allEvents);

	if (allEvents[1]) {
		const grouped = _.groupBy(flattened, s => s.startTs);
		
		return Object.values(grouped).map(sessions => {
			if (sessions.length < 2) return sessions[0];

			return sessions.find(s => !s.isInstance);
		})
	}

	return flattened;
}