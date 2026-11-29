import {register as register_icons} from '../registers/icons.js'
import {register as register_translation_keys} from '../registers/translations.js'
import { GibbLogger } from './logger.js'


/**
 * @namespace Registry
 */

const LOGGER = new GibbLogger("Registry")

export async function init() {
	LOGGER.log(`Registered ${await register_icons()} icons`,"Init")
	LOGGER.log(`Registered ${await register_translation_keys()} translation keys`,"Init")
}