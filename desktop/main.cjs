const { app, BrowserWindow, net, protocol } = require("electron");
const { join, resolve, sep } = require("node:path");
const { pathToFileURL } = require("node:url");

const origin = "mindsprint://app";
const frontend = join(app.getAppPath(), "dist");

protocol.registerSchemesAsPrivileged([
  { scheme: "mindsprint", privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 980,
    minWidth: 370,
    minHeight: 500,
    autoHideMenuBar: true,
    backgroundColor: "#0e1122",
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  window.removeMenu();
  window.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
  window.webContents.on("will-navigate", (event) => event.preventDefault());
  window.loadURL(`${origin}/`);
}

app.whenReady().then(() => {
  app.setAppUserModelId("com.mindsprint.desktop");
  protocol.handle("mindsprint", (request) => {
    const url = new URL(request.url);
    if (url.host !== "app" || request.method !== "GET") return new Response(null, { status: 404 });

    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response(null, { status: 400 });
    }
    const file = resolve(frontend, `.${pathname === "/" ? "/index.html" : pathname}`);
    if (!file.startsWith(`${frontend}${sep}`)) return new Response(null, { status: 404 });
    return net.fetch(pathToFileURL(file).href);
  });

  createWindow();
});

app.on("window-all-closed", () => app.quit());
