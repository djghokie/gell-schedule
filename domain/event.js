const assert = require('assert');
const { v4: uuid } = require('uuid');

const { alias } = require('gell-domain/binding/attributes');

const Timeline = require('./timeline');

const scheduleAttributes = {
	startTs: {
		type: 'timestamp',
	},
	endTs: {
		type: 'timestamp',
	}
}

/**
 * WIP: combine with session
 */
const model = {
	class: Timeline,
	attributes: {
		id: {
			type: 'uuid',
			default: z => uuid()
		},
		type: 'string',
		status: 'string',
		initiatedTs: {
			type: 'timestamp',
			default: z => Date.now()
		},
		...scheduleAttributes,

		/**
		 * WIP: full calendar attributes
		 * 	- overrides Timeline attributes which are deprecated
		 * 	- may implement as projection later
		 */
		start: {
			actor: 'calendar',
			derive: alias('startTs')
		},
		end: {
			actor: 'calendar',
			derive: alias('endTs')
		},

		actions: {
			type: 'set',
			description: 'available actions',
			notes: 'move to gell-session'
		}
	}
}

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
	const startTs = event$.startTs || Date.now();

	const event_ = new Timeline(startTs);

	mergeSession(event_, event$);

	/**
	 * WIP: initial implementations of Timeline do not have a startTs attribute
	 * 	- this attribute is used for schedule related indicies in dynamodb
	 * 	- eventually start and end attributes should be replaced
	 * 		- startTs
	 * 		- endTs
	 * 		- start and end can be implemented as projections
	 */
	event_.set('startTs', startTs);
	event_.set('duration', event$.duration);
	event_.set('endTs', event$.endTs);
	event_.set('title', event$.title);

	/**
	 * WIP: legacy Timeline events; not sure what to do with these
	 */
	// event_.deriveFormattedAttribute('scheduleDate', '_start', 'yyyy-MM-dd');
	// event_.formattedDateAttribute('formatted', 'start', FORMAT);
	// event_.formattedDateAttribute('formatted', 'end', FORMAT);

	return event_;
}

module.exports = {
	model,
	scheduleAttributes, // WIP: temp
	materialize
}
