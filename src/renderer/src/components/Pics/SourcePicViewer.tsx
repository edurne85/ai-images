import { JSX } from 'react';
import { useParams } from 'react-router';
import { BasePicViewer } from './base';

type SourcePicViewerArgs = {
    fileId: number;
};

function SourcePicViewer({ fileId }: SourcePicViewerArgs): JSX.Element {
    const path = window.api.fs.getSourcePath(fileId);
    return <BasePicViewer src={`local://${path}`} />;
    // TODO: add children block(s) with existing swaps and active tags
}

function SourcePic(): JSX.Element {
    const { fileId } = useParams();
    const parsed = Number.parseInt(fileId ?? '');
    return isNaN(parsed) ? <></> : <SourcePicViewer fileId={parsed} />;
}

export { type SourcePicViewerArgs, SourcePicViewer, SourcePic };
