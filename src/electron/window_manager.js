import { BrowserWindow, screen, app } from "electron"
import { GibbLogger } from "./logger.js"
import { fileURLToPath } from 'url'
import * as path from 'path'

// #region common

const LOGGER = new GibbLogger("WindowManager")

function determine_screen_with_pointer_center() {
    let pointer_location = screen.getCursorScreenPoint()
    let screen_data = screen.getDisplayNearestPoint(pointer_location)
    let screen_center = {x: screen_data.bounds.x + screen_data.bounds.width/2.0, y: screen_data.bounds.y + screen_data.bounds.height/2.0}
    return screen_center
}
// #endregion

// #region splash screen

let splashScreen = null
let shouldCloseSplashScreen = false

export function showSplashScreen() {
	shouldCloseSplashScreen = false
	splashScreen = new BrowserWindow({
		width: 300,
		height: 400,
		titleBarOverlay: false,
		frame: false,
		resizable: false,
		maximizable: false,
		fullscreenable: false,
		transparent: true,
		roundedCorners: false,
		skipTaskbar: true,
		webPreferences:{
			devTools:false
		}
	})
  	let position = determine_screen_with_pointer_center()
	position = {
		x: parseInt(position.x - splashScreen.getSize()[0] / 2.0),
		y: parseInt(position.y - splashScreen.getSize()[1] / 2.0)
	}
	splashScreen.setPosition(position.x, position.y)
	splashScreen.loadFile("./loading.html")
	splashScreen.on('close',(event)=>{if (!shouldCloseSplashScreen) {event.preventDefault(); return}})
	splashScreen.webContents.executeJavaScript(`setVer("${app.getVersion()}")`)
}
export function closeSplashScreen() {
	shouldCloseSplashScreen = true
	splashScreen.close()
	splashScreen = null
}
export function displayMessageOnSplashScreen(message) {
	if (splashScreen != null) {
		splashScreen.webContents.executeJavaScript(`setText("${message}")`)
	} else {
		LOGGER.warn(`Attempted to display message on splash screen when it doesn't exist.`,`displayMessageOnSplashScreen`)
	}
}

// #endregion

// #region main window

let mainWindow = null

export function openMainWindow() {
	mainWindow = new BrowserWindow({
		width: 900,
		height: 600,
		roundedCorners: false,
		icon:path.join(app.getAppPath(),'assets','img','icon.png'),
		webPreferences:{
			preload:path.join(app.getAppPath(),'preload.js'),
			contextIsolation:true,
			nodeIntegration:false
		}
	})
	mainWindow.menuBarVisible = false
	mainWindow.loadFile('index.html')
}

// #endregion



