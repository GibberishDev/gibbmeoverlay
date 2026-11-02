import { app } from 'electron'
import loopback from "loopback-capture"
import {getPIDInfo} from "./src/electron/user_audio_manager.js"

const capture = new loopback.LoopbackCapture()
app.on('ready',async ()=>{
	let pid = 0;
	(await getPIDInfo()).forEach(el => {
		if (el["binary"] == "yandexmusic") {
			pid = el["pid"]
		}
	});
	console.log(pid)
	capture.start(pid, (chunk)=>{console.log(chunk)})
})