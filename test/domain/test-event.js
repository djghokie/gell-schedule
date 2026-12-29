import assert from 'node:assert';

import * as event from '../../domain/event.js';

import { assertTimestamp } from '../../ut/assert.js';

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