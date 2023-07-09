const assert = require('assert');
const { v4: uuid } = require('uuid');

const Timeline = require('./timeline');

/**
 * Materialize EVENT session State
 * 
 * WIP: possibly rename to avoid confusion with gell-event EVENT
 */
function materialize(event$={}) {
	const event_ = new Timeline(event$.startTs || Date.now());
	event_.set('id', uuid());
	event_.set('parentId', event$.parentId);
	event_.set('conferenceId', event$.conferenceId);
	event_.set('realm', 'SCHEDULE');
	event_.set('type', event$.type || 'EVENT');
	event_.set('status', event$.status || 'SCHEDULED');
	event_.set('conferenceId', event$.conferenceId);

	return event_;
}

module.exports = {
	materialize
}
