// Pont minimal et typé entre l'interface et la coque Electron (contextIsolation actif).
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("olbShell", {
  kind: "electron",
  engineInfo: () => ipcRenderer.invoke("engine-info"),
  platformInfo: () => ipcRenderer.invoke("platform-info"),
  openVideo: () => ipcRenderer.invoke("open-video"),
  autotestConfig: () => ipcRenderer.invoke("autotest-config"),
  autotestFinish: (reportPath, error) => ipcRenderer.invoke("autotest-finish", reportPath, error),
});
