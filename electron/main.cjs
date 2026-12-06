const { app, BrowserWindow, shell, protocol } = require("electron");
const path = require("path");
const fs = require("fs");

// 单例锁：阻止重复启动多个实例抢占同一数据目录
const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  const APP_PROTOCOL = "app";
  const APP_ORIGIN = `${APP_PROTOCOL}://localhost`;
  // __dirname 在开发环境指向 electron/，在 asar 内同样可用
  const DIST_DIR = path.join(__dirname, "..", "dist");

  // 必须在 app.ready 之前注册为特权协议，否则 ES module 会被当作不安全的跨源请求拦截
  protocol.registerSchemesAsPrivileged([
    {
      scheme: APP_PROTOCOL,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        allowServiceWorkers: true,
        bypassCSP: false,
        corsEnabled: true,
        stream: false,
      },
    },
  ]);

  const MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".map": "application/json; charset=utf-8",
  };

  let mainWindow = null;

  function safeResolvePath(url) {
    // 仅处理本应用协议下的路径，剥离查询串与哈希，防止目录穿越
    const parsed = new URL(url);
    let pathname = decodeURIComponent(parsed.pathname);
    if (pathname === "/" || pathname === "") pathname = "/index.html";

    const resolved = path.resolve(DIST_DIR, "." + pathname);
    const root = path.resolve(DIST_DIR) + path.sep;
    if (!resolved.startsWith(root) && resolved !== path.resolve(DIST_DIR, "index.html")) {
      return null;
    }
    return resolved;
  }

  function registerLocalProtocol() {
    protocol.handle(APP_PROTOCOL, (request) => {
      const filePath = safeResolvePath(request.url);
      if (!filePath) {
        return new Response("Forbidden", { status: 403 });
      }
      try {
        // Electron 对 fs 模块打了 asar 补丁，可直接读取打包后的内联文件
        const data = fs.readFileSync(filePath);
        const ext = path.extname(filePath).toLowerCase();
        const mime = MIME_TYPES[ext] || "application/octet-stream";
        return new Response(data, {
          status: 200,
          headers: { "Content-Type": mime },
        });
      } catch (err) {
        return new Response("Not Found", { status: 404 });
      }
    });
  }

  function createWindow() {
    mainWindow = new BrowserWindow({
      width: 1180,
      height: 820,
      minWidth: 860,
      minHeight: 620,
      title: "玄机阁 · 传统命理文化体验",
      backgroundColor: "#f6f7ff",
      show: false,
      webPreferences: {
        // 关闭 Node 集成与远程模块，渲染进程仅运行本地静态资源
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        devTools: false,
      },
    });

    mainWindow.loadURL(`${APP_ORIGIN}/index.html`);

    mainWindow.once("ready-to-show", () => {
      mainWindow.show();
    });

    // 站外链接交由系统默认浏览器处理，避免桌面窗口被劫持导航
    mainWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith("http://") || url.startsWith("https://")) {
        shell.openExternal(url);
      }
      return { action: "deny" };
    });

    mainWindow.on("closed", () => {
      mainWindow = null;
    });
  }

  app.whenReady().then(() => {
    registerLocalProtocol();
    createWindow();

    app.on("activate", () => {
      // macOS：点击 Dock 图标时若窗口已关闭则重建
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("second-instance", () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.on("window-all-closed", () => {
    // macOS 惯例：关闭窗口不退出应用；Windows/Linux 退出
    if (process.platform !== "darwin") app.quit();
  });
}
