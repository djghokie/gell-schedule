/**
 * WIP: trying declarative approach to defining named queries
 *  - define arguments
 *      - follows gell-domain modeling concepts
 *  - adding "filter" concept
 *      - can be used for mock stores
 *      - keeps mock and dynamodb implementations together
 *      - also could potentially be used for observing a set of sessions
 *  - querying mechanism can perform validation
 */

exports['scheduled.timerange'] = {
    name: 'scheduled.timerange',
    description: 'query for scheduled sessions by timestamp range',
    parameters: {
        type: {
            type: 'string',
            description: 'type of event',  // required to avoid scan
        },
        startTs: {
            type: 'timestamp',
            description: 'start of timestamp range (inclusive)'
        },
        endTs: {
            type: 'timestamp',
            description: 'end of timestamp range (inclusive)'
        },
    },
    filter: (items, { startTs, endTs, type }) => {
        return items.filter(s$ => {
            if (s$.startTs === undefined) return false;

            if (type && s$.type !== type) return false;

            if (s$.startTs < startTs) return false;
            if (s$.startTs > endTs) return false;
    
           return true;
        });
    },
    query: ({ type, startTs, endTs }) => {
        return {
            table: 'dynamodb.table.session',
            hash: type,
            options: {
                index: 'schedule_type',
                between: [startTs, endTs],
                filters: [{
                    attr: 'recurringEndDate',
                    exists: false,
                }]
            }
        }
    }
};
