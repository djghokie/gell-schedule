import assert from 'node:assert';

import * as resource from '../../snapshot/resource.js';
import * as queries from '../../ut/dynamodb/queries.js';

const HOUR = 1000 * 60 * 60;
const DAY = HOUR * 24;

describe('resource snapshot', function() {
	let event;

	beforeEach(function() {
		this.store.queries.registerModule(queries);

		event = this.event({ resourceId: '100' });
		event.deps = this.deps.branch({ sessionStore: this.store });
	})

	describe('api', function() {
		it('returns scheduled sessions for the resource within the range', async function() {
			const startTs = Date.UTC(2024, 7, 16);

			await this.store.save({ type: 'EVENT', id: '1', resourceId: '100', startTs: startTs + HOUR });
			await this.store.save({ type: 'EVENT', id: '2', resourceId: '200', startTs: startTs + HOUR });
			await this.store.save({ type: 'EVENT', id: '3', resourceId: '100', startTs: startTs + DAY * 2 });

			event.params.startTs = startTs;
			event.params.endTs = startTs + DAY;

			const sessions = await resource.api(event);

			assert.deepStrictEqual(sessions.map(s$ => s$.id), ['1']);
		})

		it('prefers a scheduled session over its recurring instance', async function() {
			const startTs = Date.now();
			const recurringStartTs = startTs + HOUR;

			await this.store.save({
				type: 'RECURRING',
				id: '1',
				resourceId: '100',
				recurringStartTs,
				recurringEndDate: new Date(startTs + DAY * 30).toISOString(),
				duration: HOUR
			});
			await this.store.save({ type: 'EVENT', id: '2', resourceId: '100', startTs: recurringStartTs });

			event.params.startTs = startTs;
			event.params.endTs = startTs + DAY * 3;

			const sessions = await resource.api(event);

			assert.strictEqual(sessions.length, 3);
			assert.strictEqual(sessions.find(s$ => s$.startTs === recurringStartTs).id, '2');
			assert.strictEqual(sessions.filter(s$ => s$.isInstance && s$.recurringId === '1').length, 2);
		})

		it('requires endTs', async function() {
			event.params.startTs = Date.now();

			await assert.rejects(resource.api(event), /endTs is required/);
		})
	})
})
