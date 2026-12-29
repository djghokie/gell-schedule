import assert from 'node:assert';
import _ from 'lodash';

import * as tz from '../../date/tz.js';

const TIME_ZONE = 'America/Denver';

describe('time zone utilities', function() {
    beforeEach(function() {
    })

    /**
     * NOTE: if this is run on the east coast, it would fail if the util was incorrectly implemented
     */
    it('start of day time zone', function() {
        const ts = Date.UTC(2024, 10, 27, 6);  // 1a EST; 11p MT
        const startTs = tz.startOfDay(ts, TIME_ZONE).getTime();
        const expected = Date.UTC(2024, 10, 26, 7);

        assert.strictEqual(startTs, expected, `${new Date(startTs).toLocaleString()} vs ${new Date(expected).toLocaleString()}`);
    })
})
