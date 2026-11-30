import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import { type DffEntry, runDffParsed, deleteDuplicates } from './dff';
import { computeSourcePath } from './computePath';
import { getAllSources, getSourcesInGroup } from './FolderInfo';
import { ApiHandlersArgs } from '../api/Args';

let parsedDffEntries: DffEntry[] = [];

function registerFileSystemApiHandlers({ config, dataLink }: ApiHandlersArgs): void {
    ipcMain.on('fs:get:dffEntries', async (): Promise<DffEntry[]> => {
        parsedDffEntries = runDffParsed(config);
        return parsedDffEntries;
    });

    ipcMain.on('fs:delete:dffDuplicates', async (): Promise<number> =>
        deleteDuplicates(config, ...parsedDffEntries)
    );

    ipcMain.on(
        'fs:get:sourcesInGroup',
        async (_: IpcMainInvokeEvent, group: string): Promise<string[]> =>
            getSourcesInGroup(config, group)
    );

    ipcMain.on('fs:get:allSources', async (): Promise<Record<string, string[]>> =>
        getAllSources(config)
    );

    if (dataLink) {
        ipcMain.on(
            'fs:get:sourcePath',
            async (_: IpcMainInvokeEvent, sourceId: number): Promise<string> =>
                computeSourcePath(config, dataLink!.files.getEntry(sourceId)!)
        );
    } else {
        console.warn('No data link provided, cannot compute paths');
    }
}

export { registerFileSystemApiHandlers };
