const assert = require('assert');

const { State } = require('gell');

/**
 * Dispatch events to event handlers
 * 
 * WIP: support for multiple arguments to handler (generic dispatcher)
 * 	- currently only supports a single "event" argument
 * 	- this implementation is not a "generic" dispatcher
 * 	- future implementations could support multiple arguments passed as array
 * 
 * WIP: other implementations probably exist
 * 	- gell/sequence/router
 * 	- gell-runtime/sequence/dispatcher
 * 	- gell-aws-dynamodb/stream/dispatcher
 * 	- ei-ws/metrics/dispatcher
 * 	- ei-ws/metrics/dispatcher-alt
 * 	- gell-job/cli
 * 
 */
function* dispatcher(catalog) {
	assert(catalog, 'catalog is required');

	let arg = yield new State();

	function dispatch({ name, event }) {
		assert(name, 'must provide catalog name');

		const handler = catalog[name];

		assert(handler, `catalog does not define handler (name=${name})`);

		return handler(event);
	}

	while (true) {
		/**
		 * WIP: unclear how exceptions should be handled
		 * 	- without catching here, exception would exit the generator
		 * 	- with catching, caller would have to test the return value
		 */
		try {
			arg = yield dispatch(arg === undefined ? {} : arg);
		} catch (e) {
			// TODO: this should probably yield a custom "DispatcherError" or similar
			arg = yield e;
		}
	}
}

module.exports = dispatcher;