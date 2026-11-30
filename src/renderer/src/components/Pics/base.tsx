import React from 'react';
import styled from 'styled-components';
import { Media } from './Media';

type PicViewerContainerProps = {
    $hasChildren?: boolean;
    $childrenBlockHeight: number;
};
const defaultChildrenBlockHeight = 60;
const mainRowHeight = ({
    $hasChildren: hasChildren = false,
    $childrenBlockHeight: childrenBlockHeight,
}: PicViewerContainerProps): string => {
    return hasChildren ? `${100 - childrenBlockHeight}%` : '100%';
};
const childrenRowHeight = ({
    $hasChildren: hasChildren = false,
    $childrenBlockHeight: childrenBlockHeight,
}: PicViewerContainerProps): string => {
    return hasChildren ? `${childrenBlockHeight}%` : '0%';
};

const PicViewerContainer = styled.div<PicViewerContainerProps>`
    height: 100%;

    &,
    & > *,
    & > .mainRow > * {
        outline: 1px dashed #f0f;
    }
    &,
    & > * {
        width: 100%;
    }
    & > .mainRow {
        display: flex;
        flex-direction: row;
        height: ${mainRowHeight};
    }
    & > .mainRow > .pic {
        max-height: 100%;
        max-width: 100%;
        object-fit: contain;
        object-position: center;
    }
    & > .mainRow > .metaData {
        padding: 1em;
    }
    & > .mainRow > * {
        flex: 1;
    }
    & > .childrenRow {
        min-height: 100px;
        height: ${childrenRowHeight};
    }
`;

type BasePicViewerProps = {
    children?: React.ReactNode | undefined;
    childrenBlockHeight?: number;
    src: string;
    alt?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    meta?: any;
};

function BasePicViewer({
    children,
    src,
    alt,
    childrenBlockHeight = defaultChildrenBlockHeight,
}: BasePicViewerProps): React.JSX.Element {
    return (
        <PicViewerContainer $hasChildren={!!children} $childrenBlockHeight={childrenBlockHeight}>
            <div className="mainRow">
                <Media src={src} alt={alt ?? src} />
                <div className="metaData">
                    <p>File size:</p>
                    <p>File type:</p>
                    <p>Dimensions:</p>
                    <p>Frames & rate</p>
                </div>
            </div>
            <div className="childrenRow">{children}</div>
        </PicViewerContainer>
    );
}

export { type BasePicViewerProps, BasePicViewer };
