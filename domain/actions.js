const assert = require('assert');

const { State } = require('gell');

class Actions extends State {

}

const model = {
	class: Actions,
	attributes: {
	}
}

module.exports = {
    Actions,

	model,
}
