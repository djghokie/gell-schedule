import assert from 'node:assert';
import _ from 'lodash';

/**
 * Returns scheduled events by type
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
 */
export async function effect({ params={}, context={}, deps }) {
    const { type, ts, endTs } = params;
    assert(_.isString(type), 'type argument is required');

    const { logger, store } = deps.resolve('logger', 'store');

    logger.info('executing effect (name="session.scheduled")');

    if (ts) {
        var events$ = await store.drain('scheduled.type.timerange', { startTs: ts, endTs, type });
    } else {
        var events$ = await store.drain('scheduled.type.future', { startTs: ts, endTs, type });
    }

    return events$;
}
