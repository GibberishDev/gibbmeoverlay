import {register as register_icons} from '../registers/icons.js'
import {register as register_translation_keys} from '../registers/translations.js'
import { GibbLogger } from './logger.js'
import { displayMessageOnSplashScreen } from './window_manager.js'


/**
 * @namespace Registry
 */

const LOGGER = new GibbLogger("Registry")

export async function init() {
	let iconsNum=await register_icons()
	LOGGER.log(`Registered ${iconsNum} icons`,"Init")
	displayMessageOnSplashScreen(`Registered ${iconsNum} icons`)
	let translationKeysNum=await register_translation_keys()
	LOGGER.log(`Registered ${translationKeysNum} translation keys`,"Init")
	displayMessageOnSplashScreen(`Registered ${translationKeysNum} translation keys`)
}