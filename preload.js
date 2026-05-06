const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    guardarRemito: (datos) => ipcRenderer.invoke('guardar-remito', datos),
    getHistorial: () => ipcRenderer.invoke('get-historial')
});