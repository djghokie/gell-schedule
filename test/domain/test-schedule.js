const assert = require('assert');
const _ = require('lodash');

const { Schedule } = require('../../domain/schedule');
const { TimeBlock } = require('../../domain/block');

const { intervalToDuration, add, sub, isEqual } = require('date-fns');

/**
 * Creates events for unit tests
 * 
 * WIP
 * 	- maybe just a function that returns another function (or a future)
 * 	- could use scheduler?
 */
class TestEvents {

	constructor(year, month, day, timeZone) {
		assert(_.isNumber(year));
		assert(_.isNumber(month));
		assert(_.isNumber(day));

		this.startTs = Date.UTC(year, month, day);
	}

	/**
	 * Creates a test event
	 * 
	 * @param {*} offset 
	 * @param {*} duration 
	 * @param {*} attr 
	 */
	create(offset, duration, attr) {
		assert(offset);
		assert(duration);

		let start = add(this.startTs, offset);
		let end = add(start, duration);

		return {
			start,
			end
		}
	}

}

describe('schedule', function() {
	let schedule, start, end;

	it('requires events argument');
	it('requires events argument is array');

	it('contructs correctly with no arguments', function() {
		let schedule = new Schedule();

		assert(new Date(schedule.start));
		assert(new Date(schedule.end));
	})

	it('contructs correctly with interval', function() {
		let start = Date.UTC(2021, 2, 22);
		let end = Date.UTC(2021, 2, 23);

		let schedule = new Schedule({ start, end });

		assert.strictEqual(schedule.start, start);
		assert.strictEqual(schedule.end, end);
	})

	it.skip('constructs correctly with no events', function() {
		let schedule = new Schedule([]);

		assert.strictEqual(schedule.events.length, 0);
		assert.deepStrictEqual(
			intervalToDuration(schedule),
			{ years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
		);
	});

	it.skip('constructs correctly with no events and interval', function() {
		start = Date.UTC(2021, 5, 20, 8, 30);
		end = Date.UTC(2021, 5, 20, 20, 45);

		let schedule = new Schedule([], { start, end });

		assert.strictEqual(schedule.events.length, 0);
		assert.deepStrictEqual(
			intervalToDuration(schedule),
			{ years: 0, months: 0, days: 0, hours: 12, minutes: 15, seconds: 0 }
		);
	});

	it.skip('constructs correctly with events', function() {
		let testEvents = new TestEvents(2021, 6, 15);

		let events = [
			testEvents.create({ hours: 3, minutes: 30 }, { hours: 1 }),
			testEvents.create({ hours: 9, minutes: 45 }, { hours: 1 }),
		];

		let schedule = new Schedule(events);

		assert.strictEqual(schedule.events.length, 2);
		assert(isEqual(schedule.start, Date.UTC(2021, 6, 15, 3, 30)));
		assert(isEqual(schedule.end, Date.UTC(2021, 6, 15, 10, 45)));
	});

	it.skip('constructs correctly with events and interval', function() {
		start = Date.UTC(2021, 5, 20, 8, 30);
		end = Date.UTC(2021, 5, 20, 20, 45);

		let testEvents = new TestEvents(2021, 6, 15);
		let events = [
			testEvents.create({ hours: 3, minutes: 30 }, { hours: 1 }),
			testEvents.create({ hours: 9, minutes: 45 }, { hours: 1 }),
		];

		let schedule = new Schedule(events, { start, end });

		assert.strictEqual(schedule.events.length, 2);
		assert(isEqual(schedule.start, Date.UTC(2021, 5, 20, 8, 30)));
		assert(isEqual(schedule.end, Date.UTC(2021, 5, 20, 20, 45)));
	});

	describe('inserting event', function() {
		let event;

		beforeEach(function() {
			start = Date.UTC(2021, 2, 22);
			end = Date.UTC(2021, 2, 23);
	
			schedule = new Schedule({ start, end });
		})

		function insertTests(event) {
			it('adds event', function() {
				schedule.insert(event);

				assert.strictEqual(schedule.events.length, 1);
			});

			it('retaining schedule bounds', function() {
				schedule.insert(event);

				assert.strictEqual(schedule.start, start);
				assert.strictEqual(schedule.end, end);
			});

			it('bounding schedule to event', function() {
				schedule.insert(event, true);

				assert.strictEqual(schedule.start, event.start);
				assert.strictEqual(schedule.end, event.end);
			});
		}

		describe('simple event', function() {
			insertTests({ start: Date.UTC(2021, 2, 22, 8), end: Date.UTC(2021, 2, 22, 9) });
		});

		describe('handles event state', function() {
			insertTests(new TimeBlock(Date.UTC(2021, 2, 22, 8), Date.UTC(2021, 2, 22, 9)));
		});

		describe('schedule overlapping event', function() {
			beforeEach(function() {
			})

			it('start before schedule start', function() {
				event = new TimeBlock(Date.UTC(2021, 2, 21, 11), Date.UTC(2021, 2, 22, 2));

				schedule.insert(event);

				assert.strictEqual(schedule.events.length, 1);
				assert.strictEqual(schedule.start, start);
				assert.strictEqual(schedule.end, end);
			});

			it('start before schedule start adjust schedule bounds', function() {
				event = new TimeBlock(Date.UTC(2021, 2, 21, 11), Date.UTC(2021, 2, 22, 2));

				schedule.insert(event, true);

				assert.strictEqual(schedule.events.length, 1);
				assert.strictEqual(schedule.start, event.start);
				assert.strictEqual(schedule.end, event.end);
			});

			it('fully overlapping', function() {
				event = new TimeBlock(Date.UTC(2021, 2, 21, 11), Date.UTC(2021, 2, 23, 10));

				schedule.insert(event);

				assert.strictEqual(schedule.events.length, 1);
				assert.strictEqual(schedule.start, start);
				assert.strictEqual(schedule.end, end);
			});

			it('fully overlapping adjust schedule bounds', function() {
				event = new TimeBlock(Date.UTC(2021, 2, 21, 11), Date.UTC(2021, 2, 23, 2));

				schedule.insert(event, true);

				assert.strictEqual(schedule.events.length, 1);
				assert.strictEqual(schedule.start, event.start);
				assert.strictEqual(schedule.end, event.end);
			});
		});

		describe('multiple events', function() {
			it('in sequential order', function() {
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 11), Date.UTC(2021, 2, 22, 13)));
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 21), Date.UTC(2021, 2, 22, 23)));

				assert.strictEqual(schedule.events.length, 2);
				assert.strictEqual(schedule.start, start);
				assert.strictEqual(schedule.end, end);
				assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 11));
				assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 22, 23));
			})

			it('in reverse order', function() {
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 21), Date.UTC(2021, 2, 22, 23)));
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 11), Date.UTC(2021, 2, 22, 13)));

				assert.strictEqual(schedule.events.length, 2);
				assert.strictEqual(schedule.start, start);
				assert.strictEqual(schedule.end, end);
				assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 11));
				assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 22, 23));
			})

			it('in reverse order adjusting schedule bounds', function() {
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 21), Date.UTC(2021, 2, 22, 23)), true);
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 11), Date.UTC(2021, 2, 22, 13)), true);

				assert.strictEqual(schedule.events.length, 2);
				assert.strictEqual(schedule.start, Date.UTC(2021, 2, 22, 11));
				assert.strictEqual(schedule.end, Date.UTC(2021, 2, 22, 23));
				assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 11));
				assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 22, 23));
			})

			it('overlapping adjusting schedule bounds', function() {
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 10), Date.UTC(2021, 2, 22, 23)), true);
				schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 13), Date.UTC(2021, 2, 22, 14)), true);

				assert.strictEqual(schedule.events.length, 2);
				assert.strictEqual(schedule.start, Date.UTC(2021, 2, 22, 10));
				assert.strictEqual(schedule.end, Date.UTC(2021, 2, 22, 23));
				assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 10));
				assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 22, 23));
			})
		})
	})

	describe('inserting events', function() {
		let event;

		beforeEach(function() {
			start = Date.UTC(2021, 2, 22);
			end = Date.UTC(2021, 2, 23);
	
			schedule = new Schedule({ start, end });
		})

		it('maintaing schedule bounds', function() {
			let events = [
				new TimeBlock(Date.UTC(2021, 2, 22, 10), Date.UTC(2021, 2, 22, 15)),
				new TimeBlock(Date.UTC(2021, 2, 22, 13), Date.UTC(2021, 2, 23, 2)),
				new TimeBlock(Date.UTC(2021, 2, 22, 12), Date.UTC(2021, 2, 22, 18))
			]

			schedule.insertAll(events);

			assert.strictEqual(schedule.events.length, 3);
			assert.strictEqual(schedule.start, start);
			assert.strictEqual(schedule.end, end);
			assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 10));
			assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 23, 2));
		});

		it('adjusting schedule bounds', function() {
			let events = [
				new TimeBlock(Date.UTC(2021, 2, 22, 10), Date.UTC(2021, 2, 22, 15)),
				new TimeBlock(Date.UTC(2021, 2, 22, 13), Date.UTC(2021, 2, 22, 14)),
				new TimeBlock(Date.UTC(2021, 2, 22, 12), Date.UTC(2021, 2, 22, 18))
			]

			schedule.insertAll(events, true);

			assert.strictEqual(schedule.events.length, 3);
			assert.strictEqual(schedule.start, Date.UTC(2021, 2, 22, 10));
			assert.strictEqual(schedule.end, Date.UTC(2021, 2, 22, 18));
			assert.strictEqual(schedule.eventBounds.start, Date.UTC(2021, 2, 22, 10));
			assert.strictEqual(schedule.eventBounds.end, Date.UTC(2021, 2, 22, 18));
		});
	});

	describe('schedule snapshot', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 2, 22);
			end = Date.UTC(2021, 2, 23);

			schedule = new Schedule({ start, end });
		})

		it('no events', function() {
			let schedule$ = schedule.snapshot();

			assert.strictEqual(schedule$.start.ts, start);
			assert.strictEqual(schedule$.end.ts, end);
		});

		it('single non-State event', function() {
			schedule.insert({
				start: Date.UTC(2021, 2, 22, 8),
				end: Date.UTC(2021, 2, 22, 10)
			});

			let schedule$ = schedule.snapshot();

			assert.strictEqual(schedule$.start.ts, start);
			assert.strictEqual(schedule$.end.ts, end);
			assert.strictEqual(schedule$.events.length, 1);
			assert.strictEqual(schedule$.events[0].start, Date.UTC(2021, 2, 22, 8));
		});

		it('single TimeBlock event', function() {
			schedule.insert(new TimeBlock(Date.UTC(2021, 2, 22, 8), Date.UTC(2021, 2, 22, 10)));

			let schedule$ = schedule.snapshot();

			assert.strictEqual(schedule$.start.ts, start);
			assert.strictEqual(schedule$.end.ts, end);
			assert.strictEqual(schedule$.events.length, 1);
			assert.strictEqual(schedule$.events[0].start.ts, Date.UTC(2021, 2, 22, 8));
		});
	})

	// TODO: this is really just testing the available iterator
	describe('no events', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);

			schedule = new Schedule({ start, end });
		})

		describe('available iterator forward', function() {
			it('returns single block', function() {
				let $available = schedule.available();

				assert($available.next().value);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});

			it('returns single block with ts supplied', function() {
				let $available = schedule.available(start + 100000);

				assert($available.next().value);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});

			it('has correct start time', function() {
				let $available = schedule.available();

				let block = $available.next().value;
				assert.strictEqual(block.start, start);
			});

			it('has correct end time', function() {
				let $available = schedule.available();

				let block = $available.next().value;
				assert.strictEqual(block.end, end);
			});

			it('is start and end of Schedule', function() {
				let $available = schedule.available();

				let block = $available.next().value;
				assert.strictEqual(block.isScheduleStart, true);
				assert.strictEqual(block.isScheduleEnd, true);
			});

			it('has no adjacent events', function() {
				let $available = schedule.available();

				let block = $available.next().value;
				assert(_.isUndefined(block.priorEvent));
				assert(_.isUndefined(block.nextEvent));
			});

			it('returns no blocks if outside of schedule', function() {
				let $available = schedule.available(Date.now());

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});
		});

		describe('available iterator reverse', function() {
			it('returns single block', function() {
				let $available = schedule.available(undefined, true);

				assert($available.next().value);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});

			it('returns single block with ts supplied', function() {
				let $available = schedule.available(start + 100000, true);

				assert($available.next().value);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});

			it('has correct start time', function() {
				let $available = schedule.available(start + 100000, true);

				let block = $available.next().value;
				assert.strictEqual(block.start, start);
			});

			it('has correct end time', function() {
				let $available = schedule.available(start + 100000, true);

				let block = $available.next().value;
				assert.strictEqual(block.end, end);
			});

			it('returns no blocks if outside of schedule', function() {
				let $available = schedule.available(start - 1000, true);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});
		});
	})

	describe('single event entire schedule', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);

			let event = { start, end };

			schedule = new Schedule();
			schedule.insert(event, true);
		})

		describe('available iterator', function() {
			it('forward returns no blocks', function() {
				let $available = schedule.available();

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});

			it('reverse returns no blocks', function() {
				let $available = schedule.available(undefined, true);

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});
		})
	})

	describe('single event overlapping schedule', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);

			let event = {
				start: sub(start, { hours: 1 }).getTime(),
				end: add(end, { hours: 1 }).getTime()
			};

			schedule = new Schedule({ start, end });
			schedule.insert(event);
		})

		describe('available iterator', function() {
			it('returns no blocks', function() {
				let $available = schedule.available();

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});
		})
	})

	describe('single event partially overlapping schedule', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);
		})

		describe('overlap start', function() {
			beforeEach(function() {
				// overlaps start on either side by 1 hour
				let event = {
					start: sub(start, { hours: 1 }).getTime(),
					end: add(start, { hours: 1 }).getTime()
				};
				schedule = new Schedule({ start, end });
				schedule.insert(event);
			})

			describe('available iterator', function() {
				it('returns single block', function() {
					let $available = schedule.available();
	
					assert.strictEqual(Array.from($available).length, 1);
				});

				it('returns correct block', function() {
					let $available = schedule.available();

					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, add(schedule.start, { hours: 1 }).getTime());
					assert.deepStrictEqual(block.end, schedule.end);
				});

				it('block is end of Schedule', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
					assert.strictEqual(block.isScheduleStart, false);
					assert.strictEqual(block.isScheduleEnd, true);
				});
	
				it('has only prior event', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
					assert(block.priorEvent);
					assert(_.isUndefined(block.nextEvent));

					assert.strictEqual(block.priorEvent.start, sub(start, { hours: 1 }).getTime());
				});
	
			})
		})

		describe('overlap end', function() {
			beforeEach(function() {
				let event = {
					start: sub(end, { hours: 1 }).getTime(),
					end: add(end, { hours: 1 }).getTime()
				};
				schedule = new Schedule({ start, end });
				schedule.insert(event);
			})

			describe('available iterator', function() {
				it('returns single block', function() {
					let $available = schedule.available();
	
					assert.strictEqual(Array.from($available).length, 1);
				});

				it('returns correct block', function() {
					let $available = schedule.available();

					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, schedule.start);
					assert.deepStrictEqual(block.end, sub(schedule.end, { hours: 1 }).getTime());
				});

				it('block is start of Schedule', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
					assert.strictEqual(block.isScheduleStart, true);
					assert.strictEqual(block.isScheduleEnd, false);
				});
	
				it('has only next event', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
					assert(_.isUndefined(block.priorEvent));
					assert(block.nextEvent);

					assert.strictEqual(block.nextEvent.start, sub(end, { hours: 1 }).getTime());
				});
			})
		})
	})

	describe('single event partially overlapping schedule', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);
			let event = {
				start: Date.UTC(2021, 5, 20, 13, 20),
				end: Date.UTC(2021, 5, 20, 14, 40)
			};
			schedule = new Schedule({ start, end });
			schedule.insert(event);
		})

		describe('available iterator', function() {
			it('returns two blocks', function() {
				let $available = schedule.available();

				assert.strictEqual(Array.from($available).length, 2);
			});

			it('returns correct first block', function() {
				let $available = schedule.available();

				let block = $available.next().value;

				assert.deepStrictEqual(block.start, schedule.start);
				assert.deepStrictEqual(block.end, Date.UTC(2021, 5, 20, 13, 20));
				assert.strictEqual(block.isScheduleStart, true);
				assert.strictEqual(block.isScheduleEnd, false);
				assert(_.isUndefined(block.priorEvent));
				assert.strictEqual(block.nextEvent.start, Date.UTC(2021, 5, 20, 13, 20));
			});

			it('returns correct second block', function() {
				let $available = schedule.available();

				$available.next();
				let block = $available.next().value;

				assert.deepStrictEqual(block.start, Date.UTC(2021, 5, 20, 14, 40));
				assert.deepStrictEqual(block.end, schedule.end);
				assert.strictEqual(block.isScheduleStart, false);
				assert.strictEqual(block.isScheduleEnd, true);
				assert.strictEqual(block.priorEvent.start, Date.UTC(2021, 5, 20, 13, 20));
				assert(_.isUndefined(block.nextEvent));
			});
		})
	})

	describe('two events', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);

			let events = [{
				start: Date.UTC(2021, 5, 20, 11, 10),
				end: Date.UTC(2021, 5, 20, 12, 40)
			}, {
				start: Date.UTC(2021, 5, 20, 14, 25),
				end: Date.UTC(2021, 5, 20, 18, 5)
			}]

			schedule = new Schedule({ start, end });
			schedule.insertAll(events);
		})

		describe('available iterator', function() {
			it('returns two blocks', function() {
				let $available = schedule.available();

				assert.strictEqual(Array.from($available).length, 3);
			});

			it('returns correct first block', function() {
				let $available = schedule.available();

				let block = $available.next().value;

				assert.deepStrictEqual(block.start, schedule.start);
				assert.deepStrictEqual(block.end, Date.UTC(2021, 5, 20, 11, 10));
				assert.strictEqual(block.isScheduleStart, true);
				assert.strictEqual(block.isScheduleEnd, false);
				assert(_.isUndefined(block.priorEvent));
				assert.strictEqual(block.nextEvent.start, Date.UTC(2021, 5, 20, 11, 10));
			});

			it('returns correct second block', function() {
				let $available = schedule.available();

				$available.next();
				let block = $available.next().value;

				assert.deepStrictEqual(block.start, Date.UTC(2021, 5, 20, 12, 40));
				assert.deepStrictEqual(block.end, Date.UTC(2021, 5, 20, 14, 25));
				assert.strictEqual(block.isScheduleStart, false);
				assert.strictEqual(block.isScheduleEnd, false);
				assert.strictEqual(block.priorEvent.start, Date.UTC(2021, 5, 20, 11, 10));
				assert.strictEqual(block.nextEvent.start, Date.UTC(2021, 5, 20, 14, 25));
			});

			it('returns correct third block', function() {
				let $available = schedule.available();

				$available.next();
				$available.next();
				let block = $available.next().value;

				assert.deepStrictEqual(block.start, Date.UTC(2021, 5, 20, 18, 5));
				assert.deepStrictEqual(block.end, schedule.end);
				assert.strictEqual(block.isScheduleStart, false);
				assert.strictEqual(block.isScheduleEnd, true);
				assert.strictEqual(block.priorEvent.start, Date.UTC(2021, 5, 20, 14, 25));
				assert(_.isUndefined(block.nextEvent));
			});
		})
	})

	describe('two events full schedule', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);

			let events = [{
				start: Date.UTC(2021, 5, 20, 8, 30),
				end: Date.UTC(2021, 5, 20, 14, 40)
			}, {
				start: Date.UTC(2021, 5, 20, 14, 40),
				end: Date.UTC(2021, 5, 20, 20, 45)
			}]

			schedule = new Schedule();
			schedule.insertAll(events, true);
		})

		describe('available iterator', function() {
			it('returns no blocks', function() {
				let $available = schedule.available();

				let next = $available.next();
				assert(_.isUndefined(next.value))
				assert(next.done);
			});
		})
	})

	describe('two events that overlap', function() {
		beforeEach(function() {
			start = Date.UTC(2021, 5, 20, 8, 30);
			end = Date.UTC(2021, 5, 20, 20, 45);
		})

		describe('second event ends after first event', function() {
			beforeEach(function() {
				let events = [{
					start: Date.UTC(2021, 5, 20, 12, 30),
					end: Date.UTC(2021, 5, 20, 13, 45)
				}, {
					start: Date.UTC(2021, 5, 20, 12, 45),
					end: Date.UTC(2021, 5, 20, 14, 10)
				}]
	
				schedule = new Schedule({ start, end });
				schedule.insertAll(events);
			})
	
			describe('available iterator', function() {
				it('returns two blocks', function() {
					let $available = schedule.available();
	
					assert.strictEqual(Array.from($available).length, 2);
				});
	
				it('returns correct first block', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, schedule.start);
					assert.deepStrictEqual(block.end, Date.UTC(2021, 5, 20, 12, 30));
					assert.strictEqual(block.isScheduleStart, true);
					assert.strictEqual(block.isScheduleEnd, false);
					assert(_.isUndefined(block.priorEvent));
					assert.strictEqual(block.nextEvent.start, Date.UTC(2021, 5, 20, 12, 30));
				});
	
				it('returns correct second block', function() {
					let $available = schedule.available();
	
					$available.next();
					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, Date.UTC(2021, 5, 20, 14, 10));
					assert.deepStrictEqual(block.end, schedule.end);
					assert.strictEqual(block.isScheduleStart, false);
					assert.strictEqual(block.isScheduleEnd, true);
					assert.strictEqual(block.priorEvent.start, Date.UTC(2021, 5, 20, 12, 45));
					assert(_.isUndefined(block.nextEvent));
				});
			})
		})

		describe('second event ends before first event ends', function() {
			beforeEach(function() {
				let events = [{
					start: Date.UTC(2021, 5, 20, 12, 30),
					end: Date.UTC(2021, 5, 20, 13, 45)
				}, {
					start: Date.UTC(2021, 5, 20, 12, 45),
					end: Date.UTC(2021, 5, 20, 13, 20)
				}]
	
				schedule = new Schedule({ start, end });
				schedule.insertAll(events);
			})
	
			describe('available iterator', function() {
				it('returns two blocks', function() {
					let $available = schedule.available();
	
					assert.strictEqual(Array.from($available).length, 2);
				});
	
				it('returns correct first block', function() {
					let $available = schedule.available();
	
					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, schedule.start);
					assert.deepStrictEqual(block.end, Date.UTC(2021, 5, 20, 12, 30));
					assert.strictEqual(block.isScheduleStart, true);
					assert.strictEqual(block.isScheduleEnd, false);
					assert(_.isUndefined(block.priorEvent));
					assert.strictEqual(block.nextEvent.start, Date.UTC(2021, 5, 20, 12, 30));
				});
	
				it('returns correct second block', function() {
					let $available = schedule.available();
	
					$available.next();
					let block = $available.next().value;
	
					assert.deepStrictEqual(block.start, Date.UTC(2021, 5, 20, 13, 45));
					assert.deepStrictEqual(block.end, schedule.end);
					assert.strictEqual(block.isScheduleStart, false);
					assert.strictEqual(block.isScheduleEnd, true);
					assert.strictEqual(block.priorEvent.start, Date.UTC(2021, 5, 20, 12, 30));
					assert(_.isUndefined(block.nextEvent));
				});
			})
		})
	})

})