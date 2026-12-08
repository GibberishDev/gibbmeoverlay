import { ipcMain, app } from "electron";
import { registeredIcons } from "./icon_manager.js";


function getIconHandler(event, id) {
	return registeredIcons[id]
}

export function registerIPCHandlers() {
	ipcMain.handle('getIcon', getIconHandler)
}