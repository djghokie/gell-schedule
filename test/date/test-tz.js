const assert = require('assert');
const _ = require('lodash');

const tz = require('../../date/tz');

const TIME_ZONE = 'America/Denver';

describe('time zone utilities', function() {
    beforeEach(function() {
    })

    /**
     * NOTE: if this is run on the east coast, it would fail if the util was incorrectly implemented
     */
    it('start of day time zone', function() {
        const ts = new Date('11/27/2024 1:00').getTime();  // 1a EST; 11p MT
        const startTs = tz.startOfDay(ts, TIME_ZONE).getTime();
        const expected = new Date('11/26/2024 2:00').getTime();

        assert.strictEqual(startTs, expected, `${new Date(startTs).toLocaleString()} vs ${new Date(expected).toLocaleString()}`);
    })
})
