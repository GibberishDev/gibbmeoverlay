import { app, ipcMain } from 'electron'
import * as UserOS from './src/electron/user_os.js'
import { GibbLogger } from './src/electron/logger.js'
import * as Registry from './src/electron/registry.js'
import { displayMessageOnSplashScreen, closeSplashScreen, showSplashScreen, openMainWindow } from './src/electron/window_manager.js'
import path from 'path'
import * as fs from 'fs'
import { startWebSocketServer } from './src/electron/overlay_io.js'
import { registeredIcons } from './src/electron/icon_manager.js'

const LOGGER = new GibbLogger('Main')

/**
 * Moves session data to user's temp location and places a note in config directory about that
 */
function redirectPaths() {
	let newSessionPath = path.join(app.getPath('temp'),"gibbmeoverlay")
	if (!fs.existsSync(newSessionPath)) {
		fs.mkdirSync(newSessionPath)
	}
	app.setPath("sessionData",newSessionPath)
	if (!fs.existsSync(path.join(app.getPath('userData'),"LookingForSomething.txt"))) {
		fs.writeFile(
			path.join(app.getPath('userData'),"LookingForSomething.txt"),
			`If you are looking for session storage data I moved it to Temp location on your system.\nThere is little to no reason for average user to have it in same folder as user configs.\nIf you disagree with that decision you can change that behavior in app settings and it will take effect on next app restart\n	- GibbDev`,
			{encoding:"utf-8"},
			()=>{}
		)
	}
}

redirectPaths()

app.on('ready',async ()=>{
	//TODO: open loading app card
	showSplashScreen()
	LOGGER.log(`GibbMeOverlay App init started`,"ready")
	LOGGER.log(`Version: ${app.getVersion()}`,"ready")
	LOGGER.log(`     OS: ${UserOS.getOSName()}`,"ready")
	LOGGER.log(`Running registers...`,"ready")
	displayMessageOnSplashScreen(`Running registers...`)
	await Registry.init()
	LOGGER.log(`Starting websocket server...`,"ready")
	displayMessageOnSplashScreen(`Starting websocket server...`)
	startWebSocketServer()
	LOGGER.log(`Checking authenticated integrations...`,"ready")
	displayMessageOnSplashScreen(`Checking authenticated integrations...`)
	closeSplashScreen()
	openMainWindow()
})


function getIconHandler(event, id) {
	return registeredIcons[id]
}

ipcMain.handle('getIcon', getIconHandler)