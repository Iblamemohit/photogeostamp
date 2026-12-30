declare module "piexifjs" {
  export type ExifRational = [number, number];
  export type ExifValue =
    | string
    | number
    | number[]
    | ExifRational
    | ExifRational[];

  export interface ExifData {
    "0th"?: Record<number, ExifValue>;
    Exif?: Record<number, ExifValue>;
    GPS?: Record<number, ExifValue>;
    Interop?: Record<number, ExifValue>;
    "1st"?: Record<number, ExifValue>;
    thumbnail?: string | null;
  }

  export const ImageIFD: {
    Orientation: number;
    Make: number;
    Model: number;
    Software: number;
    DateTime: number;
    [key: string]: number;
  };

  export const ExifIFD: {
    DateTimeOriginal: number;
    DateTimeDigitized: number;
    [key: string]: number;
  };

  export const GPSIFD: {
    GPSVersionID: number;
    GPSLatitudeRef: number;
    GPSLatitude: number;
    GPSLongitudeRef: number;
    GPSLongitude: number;
    GPSAltitudeRef: number;
    GPSAltitude: number;
    [key: string]: number;
  };

  export function dump(exifObj: ExifData): string;
  export function insert(exifBytes: string, jpegDataUrl: string): string;
  export function load(jpegDataUrl: string): ExifData;
  export function remove(jpegDataUrl: string): string;

  const piexif: {
    ImageIFD: typeof ImageIFD;
    ExifIFD: typeof ExifIFD;
    GPSIFD: typeof GPSIFD;
    dump: typeof dump;
    insert: typeof insert;
    load: typeof load;
    remove: typeof remove;
  };

  export default piexif;
}
