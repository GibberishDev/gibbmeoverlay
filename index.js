import { app } from 'electron'
import * as UserOS from './src/electron/user_os.js'
import { GibbLogger } from './src/electron/logger.js'
import * as Registry from './src/electron/registry.js'
import { listenToAudioInput } from './src/electron/user_audio_manager.js'

const LOGGER = new GibbLogger('Main')

app.on('ready',async ()=>{
	//TODO: open loading app card
	LOGGER.log(`GibbMeOverlay App init started`,"ready")
	LOGGER.log(`Version: ${app.getVersion()}`,"ready")
	LOGGER.log(`     OS: ${UserOS.getOSName()}`,"ready")
	LOGGER.log(`Running registers...`,"ready")
	await Registry.init()
	LOGGER.log(`Starting websocket server...`,"ready")
	LOGGER.log(`Checking authenticated integrations...`,"ready")
})