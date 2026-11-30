import { app, shell, BrowserWindow, ipcMain, protocol, net } from 'electron';
import { join } from 'path';
import { pathToFileURL } from 'node:url';
import { electronApp, optimizer, is } from '@electron-toolkit/utils';
import icon from '../../resources/icon.png?asset';
import { type Config, type ConfigWithDb, initializeConfig } from './config.defs';
import { rawConfig } from './config';
import { registerApiHandlers } from './api';
import {
    startDbLinks,
    matchFolders,
    autoDeleteDuplicates,
    autoDumpSources,
} from './startup-checks';

let config: Config | null = null;

function createWindow(): void {
    // Create the browser window.
    const mainWindow = new BrowserWindow({
        width: 1700,
        height: 950,
        show: false,
        autoHideMenuBar: !config?.debug,
        ...(process.platform === 'linux' ? { icon } : {}),
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            sandbox: false,
        },
    });

    mainWindow.on('ready-to-show', () => {
        mainWindow.show();
    });

    mainWindow.webContents.setWindowOpenHandler((details) => {
        shell.openExternal(details.url);
        return { action: 'deny' };
    });

    // HMR for renderer base on electron-vite cli.
    // Load the remote URL for development or the local html file for production.
    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }
}

protocol.registerSchemesAsPrivileged([
    {
        scheme: 'local',
        privileges: {
            secure: true,
            supportFetchAPI: true,
            bypassCSP: true,
            stream: true, // Required for audio/video seeking
        },
    },
]);

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
    // Set app user model id for windows
    electronApp.setAppUserModelId('com.electron');
    protocol.handle('local', (request) => {
        // Strip 'local://' and decode URI characters (like spaces)
        const filePath = decodeURIComponent(request.url.slice('local://'.length));
        return net.fetch(pathToFileURL(filePath).toString());
    });

    // Default open or close DevTools by F12 in development
    // and ignore CommandOrControl + R in production.
    // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
    app.on('browser-window-created', (_, window) => {
        optimizer.watchWindowShortcuts(window);
    });

    // IPC test
    ipcMain.on('ping', () => console.log('pong'));

    // Initialize config and data links
    (async () => {
        try {
            config = await initializeConfig(rawConfig);
            if (config.debug) {
                console.debug('Processed config', config);
            }
            autoDumpSources(config);
            const dataLink = await startDbLinks(config);
            registerApiHandlers({ config, dataLink });
            autoDeleteDuplicates(config);
            if (config.db && dataLink) {
                await matchFolders(config as ConfigWithDb, dataLink);
            }
        } catch (error) {
            console.error('Failed to initialize config', error);
        }

        createWindow();

        app.on('activate', function () {
            // On macOS it's common to re-create a window in the app when the
            // dock icon is clicked and there are no other windows open.
            if (BrowserWindow.getAllWindows().length === 0) createWindow();
        });
    })();
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
