import assert from 'node:assert';
import _ from 'lodash';

import * as javascript from 'gell-domain/binding/javascript';

const model = {
	attributes: {
		startTs: 'timestamp',
		duration: 'number',
		endTs: 'timestamp'
	}
}

const materialize = template$ => javascript.materialize(template$, model);

export {
	model,
	materialize,
}
