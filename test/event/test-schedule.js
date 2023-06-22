const assert = require('assert');

const schedule = require('../../event/schedule');

describe('schedule event', function() {
	let event;

	describe('action', function() {
		let startTs, plan$, template$;

		beforeEach(function() {
			plan$ = {
				id: 'unittest-plan'
			};
			template$ = {
				title: "Future Tutoring Session",
				// duration: oneHour(),
				duration: 1000*60*60,
				type: "entheon#tutoring#virtual",  // WIP: spitballing here
			};
			startTs = Date.UTC(2024, 8, 23, 15, 30);

			event = {
				deps: {},
				source: {
					params: {
						planId: plan$.id,
						startTs,
					}
				},

				plan$,  // WIP: TEMP
				template$  // WIP: TEMP
			}
		})

		it('returns event', async function() {
			const event_ = await schedule.action(event);

			const event$ = event_.snapshot();

			assert.strictEqual(event$.planId, plan$.id);
			assert.strictEqual(event$.start, startTs);
			assert.strictEqual(event$.end, Date.UTC(2024, 8, 23, 16, 30));
			assert.strictEqual(event$.title, "Future Tutoring Session");
			assert.strictEqual(event$.type, "entheon#tutoring#virtual");
		})
	})
})