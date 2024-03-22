const assert = require('assert');
const validate = require('gell-session/validate');

/**
 * Snapshot all events for a given resource bounded by a start and end timestamp
 * 
 * WIP: depends on "scheduled.resource" named query being defined
 * 	- parameterize with context to allow for other named query
 * 
 * WIP: how to handle events with no endTs?
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
	validate.basic(event);

	const { deps, params={} } = event;

	const { resourceId, startTs, endTs } = params;
	assert(resourceId, `resourceId is required`);
	assert(startTs, `startTs is required`);
	assert(endTs, `endTs is required`);

	const { logger, sessionStore } = deps.resolve('logger', 'sessionStore');

	logger.info(`fetching recurring scheduled sessions`);

	const queryName = 'scheduled.resource';  // WIP: parameterize

	return sessionStore.drain(queryName, { resourceId, startTs, endTs });
}
