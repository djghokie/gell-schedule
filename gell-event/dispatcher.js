const assert = require('assert');

const { State } = require('gell');

/**
 * Dispatch events to event handlers
 * 
 * WIP: this might be a more generalized concept
 * 	- put in gell?
 * 	- doesn't necessarily have to be events
 * 
 * WIP: other implementations probably exist
 * 	- gell-runtime/sequence/dispatcher
 * 	- gell-aws-dynamodb/stream/dispatcher
 * 	- ei-ws/metrics/dispatcher
 * 	- ei-ws/metrics/dispatcher-alt
 * 	- gell/sequence/router
 * 	- gell-job/cli
 * 	- express-message package has been used in the past
 */
function* dispatcher(catalog) {
	assert(catalog, 'catalog is required');

	let arg = yield new State();

	function dispatch({ name, event }) {
		// assert(arg, 'must pass event to next()');

		// const { name } = event;

		assert(name, 'event must provide name');

		const handler = catalog[name];

		assert(handler, `catalog does not define event (name=${name})`);

		return handler(event);
	}

	while (true) {
		/**
		 * WIP: unclear how exceptions should be handled
		 * 	- without catching here, exception would exit the generator
		 * 	- with catching, caller would have to test the return value
		 */
		try {
			yield dispatch(arg === undefined ? {} : arg);
		} catch (e) {
			// TODO: this should probably yield a custom "DispatcherError" or similar
			yield e;
		}
	}
}

module.exports = dispatcher;