const session = require('gell-session/domain/session');
const javascript = require('gell-domain/binding/javascript');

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

module.exports = {
    TYPE,
	model,
    materialize: session$ => javascript.materialize(session$, model)
}
