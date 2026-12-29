const assert = require('assert');

const { startOfDay, endOfDay } = require('date-fns');
const { fromZonedTime, toZonedTime } = require('date-fns-tz');

exports.startOfDay = function(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = toZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedStart = startOfDay(zonedDate);  // midnight machine time zone
    
    return fromZonedTime(zonedStart, timeZone);  // offset by +2 hours if MT tp EST
}

exports.endOfDay = function(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = toZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedEnd = endOfDay(zonedDate);  // midnight machine time zone
    
    return fromZonedTime(zonedEnd, timeZone);  // offset by +2 hours if MT tp EST
}