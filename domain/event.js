const assert = require('assert');
const { v4: uuid } = require('uuid');

const Timeline = require('./timeline');

/**
 * Merge session attributes into Timeline
 * 
 * WIP: this should be in gell-session/domain/session#merge
 * 
 * @param {*} event_ 
 * @param {*} event$ 
 */
function mergeSession(event_, event$) {
	event_.set('id', event$.id || uuid());
	event_.set('parentId', event$.parentId);
	event_.set('conferenceId', event$.conferenceId);
	event_.set('userId', event$.userId);
	event_.set('userName', event$.userName);
	
	event_.set('type', event$.type);
	event_.set('status', event$.status);

	event_.set('initiatedTs', event$.initiatedTs || Date.now());
	event_.set('updatedTs', event$.updatedTs);
	event_.set('endedTs', event$.endedTs);
	event_.set('expirationTs', event$.expirationTs);

	event_.set('lastEvent', event$.lastEvent);
	event_.set('ttl', event$.ttl);
}

/**
 * Materialize EVENT session State
 * 
 * WIP: possibly rename to avoid confusion with gell-session EVENT
 */
function materialize(event$={}) {
	const event_ = new Timeline(event$.startTs || Date.now());

	mergeSession(event_, event$);

	event_.set('realm', 'SCHEDULE');

	return event_;
}

module.exports = {
	materialize
}
