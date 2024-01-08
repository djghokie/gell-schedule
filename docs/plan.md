# Plan

_represents a session for a planning a future event_

* NOTE: there is no compelling reason right now for this to be a separate domain object

### Plan vs Template

* `template` is object with generic attributes
	* can be used to create `plan`
	* can be associated with `plan`
* `template` examples
	* shuttle service
	* vacation activity
* `plan` is object that can be scheduled
* `plan` examples
	* reservation
	* video conference
	* vacation itinerary
* can `plan` be a `template`?
