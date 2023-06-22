# gell-schedule

* need to come up with a re-usable scheduling package

## Brainstorm

* this could eventually evolve to a Blue Hour only package
    * Blue Hour Slate
	    * SaaS platform for scheduling
* this may be just low level scheduling, timeline generation, etc

## Project Requirements

### Entheon

* maintain tutor schedules
* maintain school online schedules
* trigger when online session starts/ends
* pay periods

### Peak Shuttle

* vehicle schedules
* pricing schedules
* driver schedules
* driver notifications
    * when to send text messages
* customer follow ups

### Circle League

* scheduled games

## Features

* integration with Google Calendar
    * or other calendaring API
* event triggering
    * webhook
	* queue
	* dynamodb stream
* notifications/reminders
    * allow configuration of cron like events that are associated with calendar events

## General Notes/Brainstorm

* is this really that hard to build myself?

## Long Term

* is there a good SaaS platform for this?
    * can I create one?

## Triggering Daemon

_thoughts around daemon that would trigger scheduled events_

* comes down to precision and scale
* precision: difference between the event execution time and schedule time
* scale: how many events can be executed concurrently with minimal loss to precision

### Existing Libraries

* https://www.npmjs.com/package/node-schedule
    * cron and date specific job scheduling
* https://github.com/agenda/agenda
    * job scheduling
	* mongo backend
* https://github.com/breejs/bree
    * job scheduling
	* mature
* https://optimalbits.github.io/bull/
    * seems to be more of a queueing library
	* based on Redis
