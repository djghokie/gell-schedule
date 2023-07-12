const assert = require('assert');

const session = require('gell-session/domain/session');

/**
 * Materialize INVITATION session State
 */
function materialize(invitation$={}) {
	const invitation_ = session.materialize(invitation$);
	invitation_.set('realm', 'SCHEDULE');
	invitation_.set('type', invitation$.type || 'INVITATION');
	invitation_.set('status', invitation$.status || 'INVITED');
	invitation_.set('conferenceId', invitation$.conferenceId);
	invitation_.set('resourceId', invitation$.resourceId);
	invitation_.set('resource', invitation$.resource);

	return invitation_;
}

module.exports = {
	materialize
}
