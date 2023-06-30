const assert = require('assert');

const session = require('gell-session/domain/session');

/**
 * Materialize INVITATION session State
 */
function materialize(invitation$={}) {
	const invitation_ = session.materialize(invitation$);

	invitation_.set('realm', 'SCHEDULE');
	invitation_.set('type', 'INVITATION');
	// invitation_.set('status', invitation$.status || 'DRAFT');

	invitation_.set('updatedTs', invitation$.updatedTs || invitation_.get('initiatedTs'));

	return invitation_;
}

module.exports = {
	materialize
}
