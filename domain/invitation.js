const javascript = require('gell-domain/binding/javascript');
const session = require('gell-session/domain/session');
const event = require('./event');

const TYPE = 'INVITATION'

const model = {
	extends: [session.model],

	attributes: {
		type: {
			type: 'string',
			default: 'INVITATION'
		},
		realm: {
			type: 'string',
			default: 'SCHEDULE'
		},
		status: {
			type: 'string',
			default: 'INVITED'
		},
		resourceId: {
			type: 'uuid',
			derive: function() {
				const { id } = this.snapshotAttribute('resource') || {};
				return id;
			}
		},
		resource: {
			type: 'complex'
		},
		persona: {
			type: '',
			description: 'categorizes the resources within the context of the event; name could change to "role"'
		},
		recurringId: {
			type: 'complex'
		},
		...event.scheduleAttributes,
	}
}

module.exports = {
	TYPE,

	model,

	materialize: invitation$ => javascript.materialize(invitation$, model)
}
