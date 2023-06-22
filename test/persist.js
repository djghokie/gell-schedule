const assert = require('assert');
const _ = require('lodash');

/**
 * WIP: TEMP
 * 	- just need something to mock persistence for right now
 * 	- this should be available in gell-aws-dynamodb or similar
 * 
 */
module.exports = function* persist(store) {
	assert(_.isArray(store), 'storage array required');

	let item_ = yield;

	while (true) {
		store.push(item_.snapshot('dynamodb'));

		item_ = yield;
	}	

	// console.debug('######', "returning");
}
