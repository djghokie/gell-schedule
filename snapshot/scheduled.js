const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

/**
 * Returns scheduled events
 * 
 * NOTE
 *  - requires "store" dependency (gell-aws-dynamodb store)
 * 
 * @param {*} event 
 * @returns 
 */
exports.effect = async function(event) {
    validate.basic(event);

    const { params={}, context={}, deps } = event;

    const { ts, endTs, type } = params;
    assert(ts, 'ts argument is required');
    assert(_.isString(type), 'type argument is required');

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing effect (name="scheduled")');

	const events$ = await store.drain('scheduled.type.timerange', { startTs: ts, endTs, type });

    return events$;
}

/**
 * Returns scheduled sessions by type
 * 
 * WIP: will likely rename this
 * 
 * WIP: allow for flexible parameters
 *  - named calendar
 *      - i.e. DAY, WEEK, SEASON, etc
 *      - optional inclusive timestamp
 *      - optional time period spec
 *          - i.e 2024-12 for MONTH of December, 2024
 *  - timestamp range
 *  - date (string) range
 *      - maybe this is a named calendar defaulted to DAY
 *  - timeZone
 *      - would be required when calendar arguments supplied
 * 
 * @param {*} event 
 */
exports.api = async function(event) {
    validate.basic(event);

    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing api (name="scheduled"');
    
}
