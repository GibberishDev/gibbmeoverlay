import * as OS from 'os'
import * as fs from 'fs'

/** @namespace UserOS */
/**
 * This is a collection of methods and classes for app to interact with users operating system
 */


export function getLinuxDistro() {
  if (OS.platform() !== 'linux') return null;

  try {
    const osRelease = fs.readFileSync('/etc/os-release', 'utf8');
    const name = osRelease.match(/^PRETTY_NAME=(.*)$/m)?.[1]?.replace(/"/g, '');
	const arch = OS.machine();

    return { arch, name };
  } catch {
    return null;
  }
}

export function getWindowsVersion() {
  if (os.platform() !== 'win32') return null;

  const release = os.release();

  const build = Number(release.split('.')[2]);

  return {
    release,
    name: build >= 22000 ? 'Windows 11' : 'Windows 10',
    build,
  };
}

export function getOSName() {
	if (OS.platform() === 'linux') {
		let info=getLinuxDistro()
		return `${info.name} (${info.arch})`
	} else if (OS.platform() === 'win32') {
		let info=getWindowsVersion()
		return `${info.name} (${info.release})`
	}
}