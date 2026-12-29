import * as javascript from 'gell-domain/binding/javascript';
import { alias } from 'gell-domain/binding/attributes';
import session from 'gell-session/domain/session.js';
import * as event from './event.js';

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

const materialize = plan$ => javascript.materialize(plan$, model);

export {
	model,

	materialize
}
