import assert from 'node:assert';

import * as queries from '../../dynamodb/queries.js';

const ids = items => items.map(s$ => s$.id).sort();

describe('dynamodb queries', function() {
	describe('scheduled.type', function() {
		const NAME = 'scheduled.type';

		it('returns all scheduled sessions by type, including canceled', async function() {
			await this.store.save({ type: 'A', id: '1', startTs: 1000 });
			await this.store.save({ type: 'A', id: '2', startTs: 2000, status: 'CANCELED' });
			await this.store.save({ type: 'A', id: '3' });
			await this.store.save({ type: 'B', id: '4', startTs: 1000 });

			assert.deepStrictEqual(ids(await this.store.drain(NAME, { type: 'A' })), ['1', '2']);
		})

		it('queries the type index', function() {
			const { hash, options } = queries[NAME].query({ type: 'A' });

			assert.strictEqual(hash, 'A');
			assert.strictEqual(options.index, 'schedule_type');
		})
	})

	describe('scheduled.resource.timerange', function() {
		const NAME = 'scheduled.resource.timerange';

		beforeEach(async function() {
			await this.store.save({ type: 'INVITATION', id: '1', resourceId: '100', startTs: 1000, event: { type: 'A' } });
			await this.store.save({ type: 'INVITATION', id: '2', resourceId: '100', startTs: 3000, event: { type: 'B' } });
			await this.store.save({ type: 'INVITATION', id: '3', resourceId: '200', startTs: 1000 });
			await this.store.save({ type: 'INVITATION', id: '4', resourceId: '100', startTs: 1000, status: 'CANCELED' });
			await this.store.save({ type: 'INVITATION', id: '5', resourceId: '100', startTs: 1000, recurringEndDate: '2026-12-31' });
		})

		it('filters by range', async function() {
			const items = await this.store.drain(NAME, { resourceId: '100', startTs: 1000, endTs: 2000 });

			assert.deepStrictEqual(ids(items), ['1']);
		})

		it('does not require endTs', async function() {
			const items = await this.store.drain(NAME, { resourceId: '100', startTs: 1000 });

			assert.deepStrictEqual(ids(items), ['1', '2']);
		})

		it('filters by event type', async function() {
			const items = await this.store.drain(NAME, { resourceId: '100', startTs: 1000, type: 'B' });

			assert.deepStrictEqual(ids(items), ['2']);
		})

		it('queries by range and event type', function() {
			const { hash, options } = queries[NAME].query({ resourceId: '100', startTs: 1000, endTs: 2000, type: 'B' });

			assert.strictEqual(hash, '100');
			assert.deepStrictEqual(options.between, [1000, 2000]);
			assert.deepStrictEqual(options.filters.at(-1), { attr: 'event.type', eq: 'B' });
		})
	})
})
