import * as javascript from 'gell-domain/binding/javascript';
import session from 'gell-session/domain/session.js';
import * as event from './event.js';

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

const materialize = invitation$ => javascript.materialize(invitation$, model);

export {
	TYPE,

	model,

	materialize
}
