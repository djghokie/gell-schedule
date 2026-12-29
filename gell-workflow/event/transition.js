import assert from 'node:assert';
import _ from 'lodash';

export async function effect(event) {
    const { context={}, params={}, deps } = event;

    const { workflow_, $txn } = context;
    assert(workflow_, 'workflow_ is required');

    const { status } = params;
    assert(_.isString(status), 'status is required');

    const { logger } = deps.resolve('logger');

    logger.info('executing effect (name="workflow.transition")');

    const id = workflow_.get('id');

    logger.info(`transitioning workflow (id=${id}) to status (name=${status})`);

    workflow_.set('status', status);

    if ($txn) {
        // WIP: update instead of save here
        $txn.next({ operation: 'put', item: workflow_ });
    }

    return workflow_;
}
