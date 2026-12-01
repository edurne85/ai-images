import { type MediaType } from './MediaType';
import { type Exif } from 'exif-reader';
import type ffprobe from 'ffprobe';

type MetadataBase = {
    width: number;
    height: number;
    type: MediaType;
    size: number;
};

type SerializableExifData = Partial<
    Omit<Exif, 'Photo'> & {
        Photo?: Omit<Exif['Photo'], 'ExifVersion' | 'FlashpixVersion'>;
    }
>;

type ExifMetadata = MetadataBase & SerializableExifData;

type PngMetadata = MetadataBase & {
    texts: Record<string, string>;
};

type MpegMetadata = MetadataBase & Partial<Awaited<ReturnType<typeof ffprobe>>>;

type AnyMediaMetadata = MetadataBase | ExifMetadata | PngMetadata | MpegMetadata;

export {
    type MetadataBase,
    type ExifMetadata,
    type PngMetadata,
    type MpegMetadata,
    type AnyMediaMetadata,
};
