import {TranslationKey, registeredKeys} from '../electron/localization.js'

export async function register() {
	new TranslationKey("test.key")
	return registeredKeys.size
}