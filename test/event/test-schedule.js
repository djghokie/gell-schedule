const assert = require('assert');

const { init } = require('gell/future');

const dispatcher = require('gell-event/dispatcher');
const user = require('gell-event/user');

const plan = require('../../event/plan');
const schedule = require('../../event/schedule');

describe('schedule event', function() {
	let event;

	describe('action', function() {
		let startTs, plan_, template$;

		beforeEach(async function() {
			const [$dispatcher] = init(dispatcher({ plan: plan.action }));

			const $user = user('dan', this.deps.branch({ $dispatcher }));
			$user.next().value;

			const planParams = {
				parentId: '1000'
			}
			plan_ = await $user.next({ name: 'plan', params: planParams }).value;

			template$ = {
				title: "Future Tutoring Session",
				// duration: oneHour(),
				duration: 1000*60*60,
				type: "entheon#tutoring#virtual",  // WIP: spitballing here
			};
			startTs = Date.UTC(2024, 8, 23, 15, 30);

			event = {
				deps: this.deps,
				source: {
					params: {
						planId: plan_.id,
						startTs,
						timeZone: 'America/New York'
					},
					template: template$  // WIP: TEMP
				},
			}
		})

		it('returns event', async function() {
			const event_ = await schedule.action(event);

			const event$ = event_.snapshot();

			assert.strictEqual(event$.planId, plan_.id);
			assert.strictEqual(event$.parentId, plan_.id);
			assert.strictEqual(event$.start.ts, startTs);
			// assert.deepStrictEqual(event$.end, { ts: Date.UTC(2024, 8, 23, 16, 30)});
			assert(event$.createdTs);
			assert(event$.updatedTs);
			assert.strictEqual(event$.title, "Future Tutoring Session");
			assert.strictEqual(event$.type, "entheon#tutoring#virtual");
			assert.strictEqual(event$.scheduleDate, "2024-09-23");
			assert.strictEqual(event$.timeZone, "America/New York");
		})

		it('saves context', async function() {
			event.source.params.context = {
				email: 'dan@test.com'
			}

			await schedule.action(event);

			assert.strictEqual(this.store.items.length, 2);

			const event$ = this.store.lastSaved;

			assert.strictEqual(event$.email, 'dan@test.com');
		})
	})
})