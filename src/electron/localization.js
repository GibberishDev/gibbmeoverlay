import { GibbLogger } from "./logger.js"

export let registeredKeys = new Map()
let missingKeys=[]

const LOGGER = new GibbLogger("Localization")

export class TranslationKey {
	id=""

	constructor(id) {
		if (typeof id != "string") {
			LOGGER.error(`Invalid id for new localization key: TypeError`)
			return null
		}
		this.id=id
		if (registeredKeys.has(id)) LOGGER.warn(`Translation key with id ${id} was already registered`)
		registeredKeys.set(id, this)
	}

	getRaw(params=[]) {
		text=getTranslationFromFile(this.id)
		if (text==="null") return this.id
		return replaceParams(text, params)
	}
	getFormatted(params=[]) {
		text=getTranslationFromFile(this.id+"formatted")
		if (text==="null") return this.id
		//TODO: build dom element
		return replaceParams(text, params)
	}
}

export async function getTranslationFromFile(id, lang="en_us") {

}

/**
 * 
 * @param {String} text 
 * @param {Array[String]} params 
 */
export function replaceParams(text, params=[]) {
	if (!Array.isArray(params)) params = [params]
	let param_tag_counter=0
	text = text.replace(/(?<!\\)<p:(\d*)>/g, (match, id)=>{
		if (params.length==0) return match
		if (id != "" && params[parseInt(id)]!=undefined) return String(params[parseInt(id)])
		if (id=="") {
			let output = String(params[Math.min(params.length-1, param_tag_counter)])
			param_tag_counter++
			return output
		}
		else return match
	})
	text = replaceTimeStrings(text)
	return text
}

export function replaceTimeStrings(text) {
	text=text.replace(/(?<!\\)(<t:(\d*):([tTdDfFsSR])>)/g, (match, _, timestamp, type)=>{
		if (timestamp==="") timestamp=Date.now()
		timestamp = parseInt(timestamp)
		let date=new Date()
		date.setTime(timestamp < 1e12 ? timestamp * 1000 : timestamp)
		let locale=Intl.DateTimeFormat().resolvedOptions()
		switch (type) {
			case "t":
				return `${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",hour12:true})
				}`
			case "T":
				return `${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true})
				}`
			case "d":
				return `${
				date.toLocaleString(locale,{month:"2-digit","day":"2-digit",year:"numeric"})
				}`
			case "D":
				return `${
				date.toLocaleString(locale,{month:"long","day":"2-digit",year:"numeric"})
				}`
			case "F":
				return `${
				date.toLocaleString(locale,{weekday:"long"})
				}, ${
				date.toLocaleString(locale,{month:"long"})
				} ${
				date.toLocaleString(locale,{day:"2-digit"})
				}, ${
				date.toLocaleString(locale,{year:"numeric"})
				} at ${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",hour12:true})
				}`
			case "f":
				return `${
				date.toLocaleString(locale,{month:"long"})
				} ${
				date.toLocaleString(locale,{day:"2-digit"})
				}, ${
				date.toLocaleString(locale,{year:"numeric"})
				} at ${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",hour12:true})
				}`
			case "s":
				return `${
				date.toLocaleString(locale,{month:"2-digit","day":"2-digit",year:"numeric"})
				}, ${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",hour12:true})
				}`
			case "S":
				return `${
				date.toLocaleString(locale,{month:"2-digit","day":"2-digit",year:"numeric"})
				}, ${
				date.toLocaleString(locale,{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true})
				}`
			case "R":
				const diff = (date.getTime() - Date.now());
				if (Math.abs(diff) < 10000) return "Now"

				const units = [
					["year", 31536000000],
					["month", 2592000000],
					["day", 86400000],
					["hour", 3600000],
					["minute", 60000],
					["second", 1000],
				];

				const rtf = new Intl.RelativeTimeFormat(
					locale.locale,
					{ numeric: "auto" }
				);

				for (const [unit, seconds] of units) {
					if (Math.abs(diff) >= seconds || unit === "second") {
						return rtf.format(Math.round(diff / seconds), unit);
					}
				}
				return match
			case _:
				return match
		} 
	})
	return text.replace(/(\\<t:(\d*):([tTdDfFsSR])>)/g,"$1").replace(/\\/g, "")
}