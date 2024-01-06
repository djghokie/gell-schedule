const assert = require('assert');

const { State } = require('gell');
const { init } = require('gell/future');
const session = require('gell-session/domain/session');

const schedule = require('../../event/schedule');

const scheduleScenario = require('../../scenario/schedule');

describe('schedule event', function() {
	let event, plan_;

	beforeEach(async function() {
		const $scenario = scheduleScenario('dan', '1000', this.deps);

		plan_ = (await $scenario.next({ parentId: '1000' })).value;

		event = {
			deps: this.deps,
			source: {
				params: {},
			},
		}
	})

	describe('action', function() {
		let startTs, template$;

		beforeEach(async function() {
			startTs = Date.UTC(2024, 8, 23, 15, 30);
			template$ = {
				title: "Future Tutoring Session",
				// duration: oneHour(),
				duration: 1000*60*60,
				type: "entheon#tutoring#virtual",  // WIP: spitballing here
			};

			event.source.params.planKey = { id: plan_.id, parentId: plan_.get('parentId') }
			event.source.params.startTs = startTs;
			event.source.params.timeZone = 'America/New York';
			event.source.template = template$ // WIP: TEMP
		})

		it('returns event', async function() {
			const event_ = await schedule.action(event);

			const event$ = event_.snapshot();

			assert.strictEqual(event$.parentId, plan_.id);
			assert.strictEqual(event$.conferenceId, plan_.id);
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

			assert.strictEqual(this.store.saved.length, 2);

			const event$ = this.store.lastSaved;

			assert.strictEqual(event$.email, 'dan@test.com');
		})
	})

	describe('effect', function() {
		let startTs, template$;

		beforeEach(async function() {
			event.plan_ = plan_;

			startTs = Date.UTC(2024, 8, 23, 15, 30);
			template$ = {
				title: "Future Tutoring Session",
				// duration: oneHour(),
				duration: 1000*60*60,
				type: "entheon#tutoring#virtual",  // WIP: spitballing here
			};

			event.plan_ = plan_;
			event.source.params.startTs = startTs;
			event.source.params.timeZone = 'America/New York';
			event.source.template = template$ // WIP: TEMP
		})

		it('returns event', async function() {
			const event_ = await schedule.effect(event);

			const event$ = event_.snapshot();

			assert.strictEqual(event$.parentId, plan_.id);
			assert.strictEqual(event$.conferenceId, plan_.id);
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

			await schedule.effect(event);

			assert.strictEqual(this.store.saved.length, 2);

			const event$ = this.store.lastSaved;

			assert.strictEqual(event$.email, 'dan@test.com');
		})
	})

	describe('target session', function() {
		let startTs, target_;

		beforeEach(async function() {
			target_ = session.materialize({
				id: '1001',
				parentId: '1000'
			});

			await this.store.save(target_);

			startTs = Date.UTC(2024, 8, 23, 15, 30);

			event.target_ = target_;
			event.source.params.startTs = startTs;
			event.source.params.duration = { hours: 2 };
			event.source.params.timeZone = 'America/New York';
		})

		it('updates target', async function() {
			await schedule.merge(event);

			const target$ = this.store.lastSaved;

			assert.strictEqual(target$.id, target_.id);
			assert.strictEqual(target$.parentId, target_.get('parentId'));
			// assert.strictEqual(target$.conferenceId, plan_.get('conferenceId'));
			// assert.strictEqual(target$.resourceId, resource_.get('id'));
			assert.strictEqual(target$.startTs, startTs);
			assert.strictEqual(target$.endTs, Date.UTC(2024, 8, 23, 17, 30));
			assert.strictEqual(target$.timeZone, 'America/New York');
		})

		it('with resource', async function() {
			const resource_ = new State();
			resource_.set('id', 'vehicle-100');
			resource_.set('name', 'Vehicle 100');
			event.resource_ = resource_;

			await schedule.merge(event);

			const target$ = this.store.lastSaved;

			assert.strictEqual(target$.id, target_.id);
			assert.strictEqual(target$.parentId, target_.get('parentId'));
			assert.strictEqual(target$.resourceId, resource_.get('id'));
			assert.strictEqual(target$.resource.name, "Vehicle 100");
			assert.strictEqual(target$.startTs, startTs);
			assert.strictEqual(target$.endTs, Date.UTC(2024, 8, 23, 17, 30));
			assert.strictEqual(target$.timeZone, 'America/New York');
		})
	})
})