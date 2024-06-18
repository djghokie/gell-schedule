const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

/**
 * Returns next scheduled event by type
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

    const { type } = params;
    assert(_.isString(type), 'type argument is required');

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing effect (name="scheduled.type.next")');

    const $scheduled = store.query('scheduled.type.future', { type });

    const next$ = (await $scheduled.next()).value;

    return next$;
}
