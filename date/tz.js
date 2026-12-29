import assert from 'node:assert';

import * as dateFns from 'date-fns';
import { fromZonedTime, toZonedTime } from 'date-fns-tz';

export function startOfDay(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = toZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedStart = dateFns.startOfDay(zonedDate);  // midnight machine time zone
    
    return fromZonedTime(zonedStart, timeZone);  // offset by +2 hours if MT tp EST
}

export function endOfDay(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = toZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedEnd = dateFns.endOfDay(zonedDate);  // midnight machine time zone
    
    return fromZonedTime(zonedEnd, timeZone);  // offset by +2 hours if MT tp EST
}