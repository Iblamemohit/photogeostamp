export type StampStyle = "official-dark" | "clean-white" | "simple-bar";
export type StampPosition = "bottom" | "top";
export type CoordFormat = "decimal" | "dms";

export interface StampOptions {
  style: StampStyle;
  position: StampPosition;
  coordFormat: CoordFormat;
  showAddress: boolean;
  showMap: boolean;
  showDateTime: boolean;
  showAltitude: boolean;
  customLabel: string;
  portalCompactMode: boolean;
}

export const DEFAULT_STAMP_OPTIONS: StampOptions = {
  style: "official-dark",
  position: "bottom",
  coordFormat: "decimal",
  showAddress: true,
  showMap: true,
  showDateTime: true,
  showAltitude: false,
  customLabel: "",
  portalCompactMode: false,
};

export interface Coordinates {
  latitude: number;
  longitude: number;
  altitude: number | null;
}

export interface AddressResult {
  shortPlace: string;
  fullAddress: string;
}

export interface ExtractedExif {
  hasGps: boolean;
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  dateTaken: Date | null;
  cameraMake: string | null;
  cameraModel: string | null;
  rawOrientation: number | null;
}

export type PhotoStatus =
  | "reading"
  | "geocoding"
  | "stamping"
  | "ready"
  | "no-gps"
  | "error";

export type CoordSource = "exif" | "manual" | null;

export interface PhotoItem {
  id: string;
  file: File;
  name: string;
  originalSize: number;
  status: PhotoStatus;
  errorMessage: string | null;
  exif: ExtractedExif | null;
  coordSource: CoordSource;
  coords: Coordinates | null;
  dateUsed: Date | null;
  address: AddressResult | null;
  originalPreviewUrl: string | null;
  stampedPreviewUrl: string | null;
  stampedBlob: Blob | null;
  stampedSize: number | null;
  exifPreserved: boolean;
}
