const assert = require('assert');
const _ = require('lodash');

const validate = require('gell-session/validate');

exports.effect = async function(event) {
    validate.basic(event);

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
