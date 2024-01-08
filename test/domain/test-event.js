const assert = require('assert');

const event = require('../../domain/event');

const { assertTimestamp } = require('../../ut/assert');

describe('event domain', function() {
	describe('materialize', function() {
		it('no image', function() {
			const event_ = event.materialize();

			const event$ = event_.snapshot();

			assert(event$.id);
			assertTimestamp.valid(event$.initiatedTs);
		})
	})
})