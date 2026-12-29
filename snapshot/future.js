import assert from 'node:assert';
import _ from 'lodash';

export const __metadata = {
    name: 'scheduled.future',
    description: '"scheduled.future" event',
    triggers: {
        effect: {},
        action: {}
    }
}

export async function effect(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="scheduled.future")');

    throw new Error('NYI');
}

export async function action(event) {
    const { params={}, deps } = event

    const { logger } = deps.resolve('logger')

    logger.info('executing action (name="scheduled.future")');

    
    throw new Error('NYI');
}