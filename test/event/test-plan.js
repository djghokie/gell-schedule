const assert = require('assert');
const _ = require('lodash');

const { DependencyContainer } = require('gell');

const plan = require('../../event/plan');

const persist = require('../persist');

describe('plan event', function() {
	let event, items;

	describe('action', function() {
		beforeEach(function() {
			items = [];

			const $persist = persist(items);
			$persist.next();

			event = {
				userId: 'dan',
				deps: new DependencyContainer({
					$persist
				}),
			}
		})

		it('returns session', async function() {
			const plan_ = await plan.action(event);
			// const plan$ = await plan.action(event);

			const plan$ = plan_.snapshot();

			assert(plan$.id);
			assert(plan$.initiatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
		})

		it('saves session', async function() {
			// const plan_ = await plan.action(event);
			await plan.action(event);

			assert.strictEqual(items.length, 1);

			const plan$ = items[0];

			assert(plan$.id);
			assert(plan$.initiatedTs);
			assert.strictEqual(plan$.initiatorId, 'dan');
		})
	})
})