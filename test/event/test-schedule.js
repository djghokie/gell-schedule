const assert = require('assert');
const _ = require('lodash');

const session = require('gell-session/domain/session');

const schedule = require('../../event/schedule');
const scheduleScenario = require('../../scenario/schedule');
const { assertEvent, assertTimestamp } = require('../../ut/assert');

describe('schedule event', function() {
	let event, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		event = {
			deps: this.deps,
			params: {},
			context: {},
		}

		this.store.operations.register({
			name: 'session.schedule',
			parameters: {
				startTs: 'timestamp',
				endTs: { type: 'timestamp', optional: true }
			},
			modify: (item, { startTs, endTs }) => {
				assert(item);
				assert(startTs);

				item.startTs = startTs;
				item.endTs = endTs;
				item.updatedTs = Date.now();
			}
		});
	})

	describe('effect', function() {
		let startTs, target_, $txn;

		beforeEach(async function() {
			target_ = session.materialize({
				parentId: '1000',
				type: 'MYEVENT'
			});

			await this.store.save(target_);

			startTs = Date.UTC(2024, 8, 23, 15, 30);
			event.params.startTs = startTs;
			event.context.target_ = target_;

			$txn = this.store.write();
		})

		it('returns event', async function() {
			event.params.duration = 1000*60*60;

			const event_ = await schedule.effect(event);

			const event$ = event_.snapshot();

			assertEvent.bounds(event$, startTs, Date.UTC(2024, 8, 23, 16, 30));
		})

		it('saves event', async function() {
			event.params.duration = 1000*60*60;
			event.context.$txn = $txn;

			await schedule.effect(event);
			await $txn.return().value;

			const [event$] = this.store.select({ type: 'MYEVENT' })

			assertEvent.bounds(event$, startTs, Date.UTC(2024, 8, 23, 16, 30));
		})

		it('explicit endTs', async function() {
			const endTs = Date.UTC(2024, 8, 23, 16, 45);
			event.params.endTs = endTs;
			event.context.$txn = $txn;

			await schedule.effect(event);
			await $txn.return().value;

			const [event$] = this.store.select({ type: 'MYEVENT' })

			assertEvent.bounds(event$, startTs, endTs);
		})

		it('no endTs', async function() {
			event.context.$txn = $txn;

			await schedule.effect(event);
			await $txn.return().value;

			const [event$] = this.store.select({ type: 'MYEVENT' })

			assertTimestamp.same(event$.startTs, startTs);
			assert(_.isUndefined(event$.endTs));
		})

		it('target duration', async function() {
			target_.set('duration', { hours: 2, minutes: 45 });

			event.context.$txn = $txn;

			await schedule.effect(event);
			await $txn.return().value;

			const [event$] = this.store.select({ type: 'MYEVENT' })

			assertEvent.bounds(event$, startTs, Date.UTC(2024, 8, 23, 18, 15));
		})
	})

})