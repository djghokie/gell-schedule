import session from 'gell-session/domain/session.js';

const TYPE = "SCHEDULE#EVENT";

/**
 * SESSION that can be scheduled
 * 
 * WIP: should replace event domain once Timeline refactoring is complete
 */
export default {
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
