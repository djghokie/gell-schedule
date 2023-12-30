# Event Triggers

## Object Structure

_NOTE: this is really describing `scheduler` event structure_

* `id`: uniquely identify the trigger
* `action`: intended scheduler behavior
* `startTs`: when the event should be triggered
* `delayTime`: amount of time to delay before triggering (instead of `startTs`)
* `event`: defines the event that will be triggered in the future
    * `name`: name of the event,
	* `params`: event parameters

### WIP

* how is id generated?
    * is it the sessionId?
	* are event objects generated during schedule process?
