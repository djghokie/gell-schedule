# gell-schedule

_scheduled `session`s using the `gell` framework_

* see `gell-session/domain/CONFERENCE.md` for overlap with `gell-session` conference abstraction

## Concepts

* `plan`
    * _currently refers to both an event and a domain_
	* refers to an `event`
* `event`
    * could also be called `template` "instance"
* `template`
    * used to create scheduled events
	* basis for recurring events
* `invitation`
    * used to associate people and resources to a scheduled event
	* is a Session that captures the timeline of the invitation process
	    * ...
* `resource`
* `trigger`
    * see [trigger.md](./docs//trigger.md) for more
* `timeline`
* `schedule`
	* defines how events repeat

## Events

### Schedule

_need to differentiate between `schedule` and `plan`_

* primary mechanism for scheduling future `session`s (`event`s)
* should be scheduling into some `sink`
    * `node-schedule` for runtime sequences
	* `transaction` for persistence
	* `Schedule` representation

## Brainstorm 

* distringuish between `schedule` and `calendar`
    * `schedule` represents recurring events
	* `calendar` represents scheduled events
* a scheduled event is really just a logical representation of some Session that will happen in the future
    * usually part of a larger Session
	* for example, a "meeting" may be scheduled for an hour at 1p tomorrow
	    * associated activity before the meeting takes place
		* associated activity after the meeting takes place
		* could be part of a series of associated meetings
* "templates" will play a large role in implementations
    * not sure if these are declarative or code based
	* perhaps the library assists in building code based templates
	* might be sequences (generators)
	* persistent ones might be stored in the `directory` table
	* a group of templates can be organized in to a "catalog"
* where does workflow abstraction fit in?

### Meeting Use Case

1. someone or something needs to schedule when it is going to happen
    * based on a template?
	* ...
1. people must be invited
1. resources can be associated
    * voice call
	* video conference
	* etc
1. people/resources can acknowledge the invitations in some way
    * optional step
1. people/resources can be sent notifications or reminders
1. the "meeting place" is started
    * video conference, etc
	* NOTE: as this point, a Session is in progress
1. people/resources join the meeting place
1. people/resources leave the meeting place
1. people/resource contribute follow on activities

### On Demand Notes

* in effect, on demand use cases are a type of scheduling
* this may split the domain between on demand and traditional "meeting" type scenarios

### Testing

* part of this effort should be a better approach to testing and simulation

## Use Cases

_or are these REALMs_?

* video conference
* game
* task list
* reservation
* itinerary planning