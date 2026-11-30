import { RouteObject } from 'react-router-dom';
import { FilesGrid } from '../components/Grids';
import { SourcePic } from '@renderer/components/Pics';

function filesRoutes(): RouteObject[] {
    return [
        {
            path: '/files/:folderId?',
            element: <FilesGrid />,
        },
        {
            path: '/file/:fileId',
            element: <SourcePic />,
        },
    ];
}

export { filesRoutes };
