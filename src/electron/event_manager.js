/** @namespace EventManager*/

import { AppEvent, AppEventOptions, EventSubscriber } from "./event.js"
import { GibbLogger } from "./logger.js"

const LOGGER = new GibbLogger("EventManager")

export class EventManager {

	RegisteredEvents=new Map()
	ActiveEventSubscribers=new Map()

	constructor() {

	}

	registerEvent = (id, options=AppEventOptions)=>{
		if (typeof id != "string") {
			LOGGER.error(`Invalid id for new event: id is not a string`)
			return null
		}
		id=id.trim()
		if (/[^a-zA-Z0-9\.]/.test(id)) {
			LOGGER.error(`Invalid id for new event: has invalid characters (Allowed: a-zA-Z0-9 and .)`)
			return null
		}
		if (this.RegisteredEvents.has(id)) {
			LOGGER.warn(`Current event manager already had event with id "${id}" registered. Overwriting`)
		}
		let ev = new AppEvent(id, options)
		this.RegisteredEvents.set(id, ev)
	}

	addEventSubscriber = (subscriber, events=[])=>{
		if (typeof subscriber != typeof EventSubscriber) {
			LOGGER.error(`Could not add subscriber to event list: Invalid subscriber object (must be of type EventSubscriber)`,"addEventSubscriber")
			return
		}
		let ids=[]
		events.forEach((ev)=>{
			if (typeof ev === "string" && !(/[^a-zA-Z0-9\.]/.test(ev))) {
				if (this.RegisteredEvents.has(ev)) {
					ev = this.RegisteredEvents.get(ev)
				} else {
					LOGGER.warn(`Could not subscribe "${subscriber.id}" to event with id "${ev}": Event not registered`,"addEventSubscriber")
					continue
				}
			} else if (typeof ev === typeof AppEvent) {
				if (!this.RegisteredEvents.has(ev.id)) {
					LOGGER.warn(`Could not subscribe "${subscriber.id}" to event with id "${ev.id}": Event not registered`,"addEventSubscriber")
					continue
				}
			}
			let eventID = ev.id
			if (this.ActiveEventSubscribers.has(eventID)) {
				this.ActiveEventSubscribers.get(eventID).push(subscriber)
			} else {
				this.ActiveEventSubscribers.set(eventID, [subscriber])
			}
			ev.addSubscriber(subscriber)
			subscriber.addEvent(ev)
			ids.push(eventID)
		})
		if (ids.length > 0) LOGGER.log(`Subscribed "${subscriber.id}" to ${ids.length} events`,"addEventSubscriber")
	}

	emitEvent = (ev) => {
		if (typeof ev === typeof AppEvent) {
			ev.onCall()
			if (this.ActiveEventSubscribers.has(ev.id)) {
				this.ActiveEventSubscribers.get(ev.id).forEach((sub)=>{
					sub.emitEvent(ev)
				})
			}
		}
	}

}