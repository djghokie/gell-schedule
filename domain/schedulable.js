import session from 'gell-session/domain/session.js';
import * as javascript from 'gell-domain/binding/javascript';

const TYPE = "SCHEDULE#EVENT";

/**
 * SESSION that can be scheduled
 * 
 * WIP: should replace event domain once Timeline refactoring is complete
 */
const model = {
    extends: [session.model],
    attributes: {
        type: {
            type: 'string',
            default: TYPE
        },
        timeZone: 'string',
        startTs: {
            type: 'timestamp',
        },
        endTs: {
            type: 'timestamp',
        }
    }
}

const materialize = session$ => javascript.materialize(session$, model);

export {
    TYPE,
	model,
    materialize
}
