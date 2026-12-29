import assert from 'node:assert';
import _ from 'lodash';

import * as eventDomain from '../../domain/event.js';

import * as scheduled from '../../snapshot/scheduled.js';

const testData = [{
    parentId: 'foo',
    type: 'EVENT#A',
    startTs: new Date('8/15/2024 13:00').getTime()
}, {
    parentId: 'foo',
    type: 'EVENT#A',
    startTs: new Date('8/16/2024 10:00').getTime()
}, {
    parentId: 'foo',
    type: 'EVENT#B',
    startTs: new Date('8/16/2024 15:00').getTime()
}]

describe('scheduled snapshot', function() {
    let event;

    beforeEach(async function() {
        await Promise.all(testData.map(e$ => this.store.save(eventDomain.materialize(e$))));
    })

    describe('effect', function() {
        beforeEach(function() {
            event = this.event({});
        })
    
        describe('timestamp range', function() {
            beforeEach(function() {
            })
        
            it('no results', async function() {
                const startTs = new Date('8/20/2024 8:00').getTime();
                const endTs = new Date('8/20/2024 23:00').getTime();

                event.params.type = 'EVENT#A';
                event.params.ts = startTs;
                event.params.endTs = endTs;

                const events = await scheduled.effect(event);

                assert.strictEqual(events.length, 0);
            })

            it('with type', async function() {
                const startTs = new Date('8/16/2024 8:00').getTime();
                const endTs = new Date('8/16/2024 23:00').getTime();

                event.params.ts = startTs;
                event.params.endTs = endTs;
                event.params.type = 'EVENT#A';

                const events = await scheduled.effect(event);

                assert.strictEqual(events.length, 1);
            })
        })
    })
})