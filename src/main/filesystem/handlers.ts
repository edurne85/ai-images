import { ipcMain, type IpcMainEvent } from 'electron';
import { type DffEntry, runDffParsed, deleteDuplicates } from './dff';
import { computeSourcePath } from './computePath';
import { getAllSources, getSourcesInGroup } from './FolderInfo';
import { ApiHandlersArgs } from '../api/Args';

let parsedDffEntries: DffEntry[] = [];

function registerFileSystemApiHandlers({ config, dataLink }: ApiHandlersArgs): void {
    ipcMain.on('fs:get:dffEntries', async (event: IpcMainEvent): Promise<void> => {
        parsedDffEntries = runDffParsed(config);
        event.returnValue = parsedDffEntries;
    });

    ipcMain.on('fs:delete:dffDuplicates', async (event: IpcMainEvent): Promise<void> => {
        event.returnValue = deleteDuplicates(config, ...parsedDffEntries);
    });

    ipcMain.on(
        'fs:get:sourcesInGroup',
        async (event: IpcMainEvent, group: string): Promise<void> => {
            event.returnValue = getSourcesInGroup(config, group);
        }
    );

    ipcMain.on('fs:get:allSources', async (event: IpcMainEvent): Promise<void> => {
        event.returnValue = getAllSources(config);
    });

    if (dataLink) {
        ipcMain.on(
            'fs:get:sourcePath',
            async (event: IpcMainEvent, sourceId: number): Promise<void> => {
                event.returnValue = computeSourcePath(config, dataLink!.files.getEntry(sourceId)!);
            }
        );
    } else {
        console.warn('No data link provided, cannot compute paths');
    }
}

export { registerFileSystemApiHandlers };
