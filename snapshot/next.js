import assert from 'node:assert';
import _ from 'lodash';

export const __metadata = {
    name: 'scheduled.next',
    description: '"scheduled.next" event',
    triggers: {
        effect: {},
        action: {}
    }
}

export async function effect(event) {
    const { context={}, deps } = event;

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="scheduled.next")');

    throw new Error('NYI');
}

export async function action(event) {
    const { params={}, deps } = event

    const { logger } = deps.resolve('logger')

    logger.info('executing action (name="scheduled.next")');

    
    throw new Error('NYI');
}