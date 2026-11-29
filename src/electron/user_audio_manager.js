
import loopback from "loopback-capture";
import { execFile } from "node:child_process"
import mic, { devices } from '@audio/mic'
import { GibbLogger } from "./logger.js";
import { processChunk } from "./audio_stream_processing.js";

const LOGGER = new GibbLogger("UserAudioManager")

export class UserAudioManager {
}

export class PIDAudioListener {
	PID = 0
	listening = false
	LC=null

	constructor(){
		this.LC = new loopback.LoopbackCapture()
	}

	// setProcess(PID) {
	// 	this.PID = PID
	// 	if (this.listening) {
	// 		this.stopListening()
	// 		this.startListening()
	// 	}
	// }


	startListening() {
		this.listening = true
		this.LC.start()
	}
	stopListening() {

	}

}

/**
 * @dist OnlyIn: linux
 * NOT USED ATM as loopback-capture and (a lot other) other packages are not up to my quality standards to roll out per process capture for linux
 */
export function getPIDInfo() {
	return new Promise((res, rej)=>{
		let crawledPIDs = []
		let output = []
		execFile("pw-dump",[],(err,stdout)=>{
			if(err){rej(err);return}
			try {
				const pwDumpObject = JSON.parse(stdout)
				for (let pidInfoObject of pwDumpObject) {
					if (pidInfoObject.type=="PipeWire:Interface:Node" && pidInfoObject.info?.props?.["media.class"]=="Stream/Output/Audio") {
						if (pidInfoObject.info.props["application.process.binary"] && !crawledPIDs.includes(pidInfoObject.info.props["application.process.id"])) {
							output.push({
								binary:pidInfoObject.info.props["application.process.binary"],
								pid : pidInfoObject.info.props["application.process.id"]
							})
							crawledPIDs.push(pidInfoObject.info.props["application.process.id"])
						}
					}
				}
				res(output)
			} catch (err) {rej(err)}
		})
	})
}

export function listenToAudio(appId="") {

}

var read = null

export async function listenToAudioInput(deviceId="") {
	let selectedDevice=null
	let devices = await getAudioInputInfo()
	console.log(devices)
	if (devices.length <= 0) {
		LOGGER.error(`Could not start microphone audio capture: No devices found`,"listenToAudioInput")
	}
	if (deviceId=="") {
		LOGGER.warn(`No input device id specified. Attempting default fallback...`,"listenToAudioInput")
		for (let device of devices) {
			if (device["default"] != undefined && device["id"] != undefined) {
				if (device["default"] == true) {
					deviceId = device["id"]
					selectedDevice=device
					break
				}
			}
		}
		if (deviceId == "") {
			LOGGER.error("No default input device found. Did not start listening to input","listenToAudioInput")
			return null
		}
	} else {
		for (let device of devices) {
			if (device["default"] != undefined && device["id"] != undefined) {
				if (device["id"].includes(deviceId)) {
					selectedDevice = device
					break
				}
			}
		}
		if (selectedDevice == null) {
			LOGGER.error(`Could not find device with id "${deviceId}" to start capture`,"listenToAudioInput")
			return
		}
	}
	LOGGER.log(`Selected device with id: ${selectedDevice.id}`,"listenToAudioInput")
	read = mic({ device: selectedDevice.id })
	enableStream()
	
	return selectedDevice
}

async function enableStream() {
	for await (let chunk of read) {
		processChunk(chunk)
	}
}

export async function getAudioInputInfo() {
	return await devices()
}