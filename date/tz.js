const assert = require('assert');

const { startOfDay, endOfDay } = require('date-fns');
const { zonedTimeToUtc, utcToZonedTime } = require('date-fns-tz');

exports.startOfDay = function(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = utcToZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedStart = startOfDay(zonedDate);  // midnight machine time zone
    
    return zonedTimeToUtc(zonedStart, timeZone);  // offset by +2 hours if MT tp EST
}

exports.endOfDay = function(tsOrDate, timeZone) {
    assert(timeZone);

    const zonedDate = utcToZonedTime(tsOrDate, timeZone);  // offset by -2 hours if EST to MT
    const zonedEnd = endOfDay(zonedDate);  // midnight machine time zone
    
    return zonedTimeToUtc(zonedEnd, timeZone);  // offset by +2 hours if MT tp EST
}