const assert = require('assert');
const _ = require('lodash');

exports.__metadata = {
    name: 'scheduled.future',
    description: '"scheduled.future" event',
    triggers: {
        effect: {},
        action: {}
    }
}

exports.effect = async function(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="scheduled.future")');

    throw new Error('NYI');
}

exports.action = async function(event) {
    const { params={}, deps } = event

    const { logger } = deps.resolve('logger')

    logger.info('executing action (name="scheduled.future")');

    
    throw new Error('NYI');
}