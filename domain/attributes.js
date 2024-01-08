const _ = require('lodash');

const { add } = require('date-fns');

function futureTs(tsAttribute="startTs", durationAttribute="duration") {
	return function(actor) {
		const { [tsAttribute]: startTs, [durationAttribute]: duration } = this.snapshotPartial([tsAttribute, durationAttribute], actor);
	
		if (startTs && duration) {
			if (_.isNumber(duration)) return startTs + duration;
	
			return add(startTs, duration).getTime();
		}
	}
}

module.exports = {
	futureTs,
	endTs: futureTs()
}