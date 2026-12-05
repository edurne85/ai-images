import { ipcMain, type IpcMainEvent } from 'electron';
import { type DffEntry, runDffParsed, deleteDuplicates } from './dff';
import { computeSourcePath } from './computePath';
import { getAllSources, getSourcesInGroup } from './FolderInfo';
import { ApiHandlersArgs } from '../api/Args';
import { getMetadata } from './metadata';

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
                event.returnValue = await computeSourcePath(
                    config,
                    dataLink!.files.getEntry(sourceId)!
                );
            }
        );
        ipcMain.on(
            'fs:get:sourceMetadata',
            async (event: IpcMainEvent, sourceId: number): Promise<void> => {
                const path = await computeSourcePath(config, dataLink!.files.getEntry(sourceId)!);
                event.returnValue = await getMetadata(path, config.debug);
            }
        );
    } else {
        console.warn('No data link provided, cannot compute paths');
    }
}

export { registerFileSystemApiHandlers };
