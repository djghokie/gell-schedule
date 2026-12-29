import _ from 'lodash';

import { add } from 'date-fns';

function futureTs(tsAttribute="startTs", durationAttribute="duration") {
	return function(actor) {
		const { [tsAttribute]: startTs, [durationAttribute]: duration } = this.snapshotPartial([tsAttribute, durationAttribute], actor);
	
		if (startTs && duration) {
			if (_.isNumber(duration)) return startTs + duration;
	
			return add(startTs, duration).getTime();
		}
	}
}

const endTs = futureTs();

export {
	futureTs,
	endTs
}