# Recurring Events

## General Brainstorm

* these things can be recurring
	- PLAN
	- INVITATION
* would you just have recurring plan?
	- i think no because `resource`s can modify their participation outside of `plan`
* domain object should be called `schedule` i think
	* `duration` (ms)
* not sure it make sense to use `startTs` and `endTs`
    * start and end should be in the unit of recurrence
		- daily recurrence example
			- event starts at 4p
			- starts on June 14th
			- ends on June 30th
	* you never need to query for recurring events based on `startTs`
		* or do you...
		* really it is just whether or not the rececurring event is "active"
			* could maybe be set during scheduling of first and last events
			* "activate" event
			* "deactivate" event
			* "cancel" calls "deactivate"
			* "pause"
			* "resume"
		* lastStartTs, lastEndTs, etc
		    * can be derived
* typing
	* do types need to be different?
		* this may depend on whether or not startTs/endTs are used
	* generally you will have the "event" and the "template" which represent the same thing
		- for example, a scheduled yoga class and a recurring yoga class
	* sometimes types will be different
		- for example, a reservation vs offer
* maybe there should be a event called "repeat"
	- configures a template to recurr
* templates should probably have a set of "schedules"
	* defines when event recurs
* use derived IDs for non persisted recurring events?
	* derived ids have never been used before
	* would be uuid.startTs

## Thoughts on Persistence/Querying in Dynamodb

* regular scheduled events are indexed with `startTs` range key
    * no guarantee that there will be an `endTs`
	* makes for efficient queries for use cases
	    * upcoming scheduled events
		* events starting within a time range
* recurring events could be stored the same way HOWEVER
    * to see instances of upcoming scheduled events
	    * querying starting from beginning of index
		* stop retrieving items when `endTs` < now
	* performance would degrade over time as more recurring events are added
* approaches
    * separate index for recurring events with `endTs` as the range key
	    * start from end of index
		* continue retrieving items until `endTs` < now
	* sparse index for recurring events
	    * index would only contain "active" recurring events
		* not sure the exact use cases for this

### Time Range Queries with Overlapping Events

* "active" sparse index

## Calendar Querying/Event Generation

* calendar shows date range (day, week, month, etc)
* recurring event falls within date range if
	* event startTs < range endTs
	* event endTs is null or endTs > range startTs
* what has been implemented so far here?
    * ./scheduler.js
	* ./domain/schedule

## Next Event Generation