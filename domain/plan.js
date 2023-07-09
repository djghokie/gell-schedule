const assert = require('assert');

const session = require('gell-session/domain/session');

/**
 * Materialize INVITATION session State
 */
function materialize(plan$={}) {
	const plan_ = session.materialize(plan$);
	plan_.set('parentId', plan$.parentId);
	plan_.set('conferenceId', plan$.conferenceId);
	plan_.set('realm', 'SCHEDULE');
	plan_.set('initiatorId', plan$.initiatorId);
	plan_.set('status', plan$.status || 'INITIATED');
	plan_.set('template', plan$.template);

	plan_.set('updatedTs', plan$.updatedTs || plan_.get('initiatedTs'));

	return plan_;
}

module.exports = {
	materialize
}
