enum MediaType {
    png = 'png',
    jpg = 'jpg',
    mp4 = 'mp4',
}

const videoMediaTypes: Set<MediaType> = new Set([MediaType.mp4]);

function getMediaType(path: string): MediaType | undefined {
    if (path.endsWith('.png')) {
        return MediaType.png;
    } else if (/\.jpe?g$/.test(path)) {
        return MediaType.jpg;
    } else if (path.endsWith('.mp4')) {
        return MediaType.mp4;
    } else {
        return undefined;
    }
}

function isVideo(path: string): boolean {
    const mediaType = getMediaType(path);
    return mediaType ? videoMediaTypes.has(mediaType) : false;
}

export { MediaType, videoMediaTypes, getMediaType, isVideo };
