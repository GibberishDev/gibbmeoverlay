export const AppEventOptions = {
	description:`This is default event description. Use this to describe what would call the event and example usage. This can be replaced with language key`,
	callback:undefined /** Optional callback to execute when event is emitted, regardless if event has any subscribers */
}

export class AppEvent {
	id = ""
	options = {}
	data = {}
	subscribers = new Map()
	constructor(id, options = AppEventOptions) {
		this.id = id
		this.options = options
	}

	addSubscriber = (sub)=>{
		if (typeof sub === typeof EventSubscriber) {
			this.subscribers.set(sub.id, sub)
		}
	}
	removeSubscriber = (sub) => {
		if (typeof sub === typeof EventSubscriber && this.subscribers.has(sub.id)) {
			this.subscribers.delete(sub.id)
		}
	}

	onCall = () => {

		if (this.options.callback) {
			this.options.callback(this.data)
		}
	}
}

export class EventSubscriber {
	id
	events=new Map()
	destination=""
	constructor(id, destination) {
		this.id = id
		this.destination = destination
	}
	addEvent = (ev) => {
		if (isEvent(ev)) {
			this.events.set(ev.id, ev)
		}
	}
	removeEvent = (ev) => {
		if (isEvent(ev) && this.events.has(ev.id)) {
			this.events.delete(ev.id)
		}
	}
	emitEvent = (ev) => {
		if (isEvent(ev) && this.events.has(ev.id)) {
			//TODO: implement subscriber destination and send event accordingly
		}
	}
}

function isEvent(ev) {return typeof ev === typeof AppEvent}