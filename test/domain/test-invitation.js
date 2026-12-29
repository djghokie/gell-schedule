import assert from 'node:assert';

import * as invitation from '../../domain/invitation.js';

import { assertTimestamp } from '../../ut/assert.js';

describe('invitation domain', function() {
	describe('materialize', function() {
		it('no image', function() {
			const invitation_ = invitation.materialize();

			const invitation$ = invitation_.snapshot();

			// console.debug('######', invitation$);

			assert(invitation$.id);
			assert.strictEqual(invitation$.type, invitation.TYPE);
			assert.strictEqual(invitation$.realm, 'SCHEDULE');
			assertTimestamp.valid(invitation$.initiatedTs);
			// assertTimestamp.valid(invitation$.updatedTs);
		})

		it('full image', function() {
			const resource$ = {
				id: '456',
				name: 'dan'
			}

			// WIP: add all attributes
			const invitation_ = invitation.materialize({
				id: '123',
				type: 'FOO',
				initiatedTs: Date.UTC(2023, 11, 14),
				updatedTs: Date.UTC(2023, 11, 17),
				status: 'CANCELED',
				conferenceId: '333',
				resource: resource$,
				startTs: Date.UTC(2024, 0, 10),
				endTs: Date.UTC(2024, 0, 11),
			});

			const invitation$ = invitation_.snapshot();

			console.debug('######', invitation$);

			assert(invitation$.id);
			assert.strictEqual(invitation$.id, '123');
			assert.strictEqual(invitation$.type, 'FOO');
			assertTimestamp.valid(invitation$.initiatedTs);
			assertTimestamp.valid(invitation$.updatedTs);
			assert.strictEqual(invitation$.status, 'CANCELED');
			assert.strictEqual(invitation$.conferenceId, '333');
			assert.strictEqual(invitation$.resourceId, '456');
			assert.deepStrictEqual(invitation$.resource, resource$);
			assert.strictEqual(invitation$.startTs, Date.UTC(2024, 0, 10));
			assert.strictEqual(invitation$.endTs, Date.UTC(2024, 0, 11));
		})
	})
})