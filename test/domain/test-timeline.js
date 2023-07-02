const assert = require('assert');

const Timeline = require('../../domain/timeline');

const { add, intervalToDuration } = require('date-fns');

describe('timeline', function() {
	let ts, timeline;

	beforeEach(function() {
		ts = Date.UTC(2021, 9, 1, 15, 20);

		timeline = new Timeline(ts);
	})

	describe('append', function() {
		it('returns event', function() {
			let event = timeline.append({ minutes: 30 });

			assert.strictEqual(event.start, ts);
			assert.strictEqual(event.end, add(ts, { minutes: 30 }).getTime());
		});

		it('adjusts schedule bounds', function() {
			timeline.append({ hours: 1 });

			assert.strictEqual(timeline.start, ts);
			assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 16, 20));
		});
	})

	describe('prepend', function() {
		it('returns event', function() {
			let event = timeline.prepend({ minutes: 20 });

			assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 15));
			assert.strictEqual(event.end, ts);
		});

		it('adjusts schedule bounds', function() {
			timeline.prepend({ hours: 2 });

			assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 13, 20));
			assert.strictEqual(timeline.end, ts);
		});

		it('inserts before existing event', function() {
			timeline.append({ minutes: 50 });

			let event = timeline.prepend({ minutes: 30 });

			assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 14, 50));
			assert.strictEqual(event.end, ts);
			assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 14, 50));
			assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 16, 10));
		});
	})

	describe('move event', function() {
		it('fails if index out of bounds', function() {
			timeline.append({ hours: 1, minutes: 10 });
			timeline.append({ minutes: 40 });
			timeline.append({ hours: 2 });

			assert.throws(z => timeline.move(4, Date.now()));
		});

		describe('single event timeline', function() {
			let i;

			beforeEach(function() {
				timeline.append({ minutes: 40 });
			})

			it('earlier; retain duration', function() {
				let event = timeline.move(0, Date.UTC(2021, 9, 1, 14, 30));

				i = intervalToDuration(event);
				assert.strictEqual(i.hours, 0);
				assert.strictEqual(i.minutes, 40);

				assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 14, 30));
				assert.strictEqual(event.end, Date.UTC(2021, 9, 1, 15, 10));
			});

			it('earlier; adjust duration', function() {
				let event = timeline.move(0, Date.UTC(2021, 9, 1, 14, 30), false);

				i = intervalToDuration(event);
				assert.strictEqual(i.hours, 1);
				assert.strictEqual(i.minutes, 30);

				assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 14, 30));
				assert.strictEqual(event.end, Date.UTC(2021, 9, 1, 16));
			});

			it('later; retain duration', function() {
				let event = timeline.move(0, Date.UTC(2021, 9, 1, 15, 40));

				i = intervalToDuration(event);
				assert.strictEqual(i.hours, 0);
				assert.strictEqual(i.minutes, 40);

				assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 15, 40));
				assert.strictEqual(event.end, Date.UTC(2021, 9, 1, 16, 20));
			});

			it('later; adjust duration', function() {
				let event = timeline.move(0, Date.UTC(2021, 9, 1, 15, 40), false);

				i = intervalToDuration(event);
				assert.strictEqual(i.hours, 0);
				assert.strictEqual(i.minutes, 20);

				assert.strictEqual(event.start, Date.UTC(2021, 9, 1, 15, 40));
				assert.strictEqual(event.end, Date.UTC(2021, 9, 1, 16));
			});

			it('fails if adjusting duration to negative interval', function() {
				assert.throws(z => timeline.move(0, Date.UTC(2021, 9, 1, 18, 15), false));
			});
		})

		describe('move later', function() {
			beforeEach(function() {
				timeline.append({ hours: 1, minutes: 10 });  // 15:20 - 16:30
				timeline.append({ minutes: 40 });    // 16:30 - 17:10
				timeline.append({ hours: 2 }); // 17:10 - 19:10
				timeline.append({ minutes: 20 }); // 19:10 - 19:30
			})

			describe('first event', function() {
				it('adjust duration', function() {
					timeline.move(0, Date.UTC(2021, 9, 1, 16, 5), false);

					assert.strictEqual(timeline.events[0].start, Date.UTC(2021, 9, 1, 16, 5));
					assert.strictEqual(timeline.events[0].end, Date.UTC(2021, 9, 1, 16, 30));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 16, 5));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 19, 30));
				});

				it('retain duration', function() {
					timeline.move(0, Date.UTC(2021, 9, 1, 16, 5), true);

					assert.strictEqual(timeline.events[0].start, Date.UTC(2021, 9, 1, 16, 5));
					assert.strictEqual(timeline.events[0].end, Date.UTC(2021, 9, 1, 17, 15));

					assert.strictEqual(timeline.events[1].start, Date.UTC(2021, 9, 1, 17, 15));
					assert.strictEqual(timeline.events[1].end, Date.UTC(2021, 9, 1, 17, 55));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 16, 5));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 20, 15));
				});
			})

			describe('last event', function() {
				it('adjust duration', function() {
					timeline.move(3, Date.UTC(2021, 9, 1, 19, 15), false);

					assert.strictEqual(timeline.events[3].start, Date.UTC(2021, 9, 1, 19, 15));
					assert.strictEqual(timeline.events[3].end, Date.UTC(2021, 9, 1, 19, 30));

					assert.strictEqual(timeline.events[2].start, Date.UTC(2021, 9, 1, 17, 10));
					assert.strictEqual(timeline.events[2].end, Date.UTC(2021, 9, 1, 19, 15));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 15, 20));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 19, 30));
				});

				it('retain duration', function() {
					timeline.move(3, Date.UTC(2021, 9, 1, 21, 20), true);

					assert.strictEqual(timeline.events[3].start, Date.UTC(2021, 9, 1, 21, 20));
					assert.strictEqual(timeline.events[3].end, Date.UTC(2021, 9, 1, 21, 40));

					assert.strictEqual(timeline.events[2].start, Date.UTC(2021, 9, 1, 19, 20));
					assert.strictEqual(timeline.events[2].end, Date.UTC(2021, 9, 1, 21, 20));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 17, 30));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 21, 40));
				});
			})
		})

		describe('move earlier', function() {
			beforeEach(function() {
				timeline.append({ hours: 1, minutes: 10 });  // 15:20 - 16:30
				timeline.append({ minutes: 40 });    // 16:30 - 17:10
				timeline.append({ hours: 2 }); // 17:10 - 19:10
				timeline.append({ minutes: 20 }); // 19:10 - 19:30
			})

			describe('first event', function() {
				it('adjust duration', function() {
					timeline.move(0, Date.UTC(2021, 9, 1, 14, 55), false);

					assert.strictEqual(timeline.events[0].start, Date.UTC(2021, 9, 1, 14, 55));
					assert.strictEqual(timeline.events[0].end, Date.UTC(2021, 9, 1, 16, 30));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 14, 55));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 19, 30));
				});

				it('retain duration', function() {
					timeline.move(0, Date.UTC(2021, 9, 1, 14, 55), true);

					assert.strictEqual(timeline.events[0].start, Date.UTC(2021, 9, 1, 14, 55));
					assert.strictEqual(timeline.events[0].end, Date.UTC(2021, 9, 1, 16, 5));

					assert.strictEqual(timeline.events[1].start, Date.UTC(2021, 9, 1, 16, 5));
					assert.strictEqual(timeline.events[1].end, Date.UTC(2021, 9, 1, 16, 45));

					assert.strictEqual(timeline.start, Date.UTC(2021, 9, 1, 14, 55));
					assert.strictEqual(timeline.end, Date.UTC(2021, 9, 1, 19, 5));
				});
			})
		})
	})
})
