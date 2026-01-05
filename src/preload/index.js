import { contextBridge, ipcRenderer } from 'electron'

if (process.contextIsolated) {
    try {
        contextBridge.exposeInMainWorld('electron', {
            ipcRenderer: {
                invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
                on: (channel, func) => {
                    const subscription = (_event, ...args) => func(_event, ...args)
                    ipcRenderer.on(channel, subscription)
                    return () => ipcRenderer.removeListener(channel, subscription)
                }
            }
        })
    } catch (error) {
        console.error(error)
    }
} else {
    // Legacy
    window.electron = {
        ipcRenderer: {
            invoke: (channel, ...args) => ipcRenderer.invoke(channel, ...args),
            on: (channel, func) => ipcRenderer.on(channel, func)
        }
    }
}
