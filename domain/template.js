const assert = require('assert');
const _ = require('lodash');

const javascript = require('gell-domain/binding/javascript');

const model = {
	attributes: {
		startTs: 'timestamp',
		duration: 'number',
		endTs: 'timestamp'
	}
}

module.exports = {
	model,
	materialize: template$ => javascript.materialize(template$, model),
}
