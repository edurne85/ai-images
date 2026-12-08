import React from 'react';
import styled from 'styled-components';
import { Media } from './Media';
import { AnyMediaMetadata } from 'src/schema/metadata';
import { fileSizeMixed, imageSizeMixed } from '@renderer/helpers';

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
    meta: AnyMediaMetadata;
    extraMeta?: React.ReactNode | undefined;
    alt?: string;
};

function BasePicViewer({
    children,
    src,
    meta,
    alt,
    childrenBlockHeight = defaultChildrenBlockHeight,
    extraMeta,
}: BasePicViewerProps): React.JSX.Element {
    return (
        <PicViewerContainer $hasChildren={!!children} $childrenBlockHeight={childrenBlockHeight}>
            <div className="mainRow">
                <Media src={src} alt={alt ?? src} />
                <div className="metaData">
                    <dl className="metaData">
                        <dt>File size</dt>
                        <dd>{fileSizeMixed(meta.size)}</dd>
                        <dt>File type</dt>
                        <dd>{meta.type}</dd>
                        <dt>Dimensions</dt>
                        <dd>{imageSizeMixed(meta)}</dd>
                        {/* TODO: optional fields */}
                    </dl>
                    { extraMeta && extraMeta }
                </div>
            </div>
            <div className="childrenRow">{children}</div>
        </PicViewerContainer>
    );
}

export { type BasePicViewerProps, BasePicViewer };
