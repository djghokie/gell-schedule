const javascript = require('gell-domain/binding/javascript');
const { alias } = require('gell-domain/binding/attributes');
const session = require('gell-session/domain/session');
const event = require('./event');

const model = {
	extends: [session.model],

	attributes: {
		realm: {
			type: 'string',
			default: 'SCHEDULE'
		},
		status: {
			type: 'string',
			default: 'INITIATED'
		},
		conferenceId: {
			type: 'uuid',
			derive: alias('id')
		},
		...event.scheduleAttributes,
	}
}

module.exports = {
	model,

	materialize: plan$ => javascript.materialize(plan$, model)
}
