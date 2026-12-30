const TILE_SIZE = 256;
const ZOOM = 16;
const TIMEOUT_MS = 4000;

interface TilePoint {
  tileX: number;
  tileY: number;
  offsetX: number;
  offsetY: number;
}

function latLngToTilePoint(lat: number, lng: number, zoom: number): TilePoint {
  const n = Math.pow(2, zoom);
  const clampedLat = Math.max(-85.0511, Math.min(85.0511, lat));
  const latRad = (clampedLat * Math.PI) / 180;

  const worldX = ((lng + 180) / 360) * n * TILE_SIZE;
  const worldY =
    ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) *
    n *
    TILE_SIZE;

  const tileX = Math.floor(worldX / TILE_SIZE);
  const tileY = Math.floor(worldY / TILE_SIZE);

  return {
    tileX,
    tileY,
    offsetX: worldX - tileX * TILE_SIZE,
    offsetY: worldY - tileY * TILE_SIZE,
  };
}

function loadCorsImage(url: string, timeoutMs: number): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    let settled = false;
    const finish = (value: HTMLImageElement | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };

    const timer = setTimeout(() => {
      img.src = "";
      finish(null);
    }, timeoutMs);

    img.onload = () => finish(img);
    img.onerror = () => finish(null);
    img.src = url;
  });
}

const tileCache = new Map<string, HTMLImageElement | null>();

async function fetchTile(
  z: number,
  x: number,
  y: number
): Promise<HTMLImageElement | null> {
  const n = Math.pow(2, z);
  const wrappedX = ((x % n) + n) % n;
  if (y < 0 || y >= n) return null;

  const key = `${z}/${wrappedX}/${y}`;
  if (tileCache.has(key)) {
    return tileCache.get(key) ?? null;
  }

  // Primary: OpenStreetMap standard tiles (great Indian road/landmark detail).
  // Fallback: Esri World_Street_Map (note {z}/{y}/{x} order, CORS-enabled, no key).
  const candidateUrls = [
    `https://tile.openstreetmap.org/${z}/${wrappedX}/${y}.png`,
    `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${z}/${y}/${wrappedX}`,
  ];

  for (const url of candidateUrls) {
    const img = await loadCorsImage(url, TIMEOUT_MS);
    if (img) {
      tileCache.set(key, img);
      return img;
    }
  }
  return null;
}

export async function renderMapThumbnail(
  lat: number,
  lng: number,
  size = 180
): Promise<HTMLCanvasElement | null> {
  try {
    const { tileX, tileY, offsetX, offsetY } = latLngToTilePoint(
      lat,
      lng,
      ZOOM
    );

    const centerImg = await fetchTile(ZOOM, tileX, tileY);
    if (!centerImg) return null;

    // Load neighbor tiles needed to keep the pin centered cleanly in the 180x180 crop.
    const half = size / 2;
    const dx = offsetX < half ? -1 : offsetX > TILE_SIZE - half ? 1 : 0;
    const dy = offsetY < half ? -1 : offsetY > TILE_SIZE - half ? 1 : 0;

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, size, size);

    const originX = half - offsetX;
    const originY = half - offsetY;

    ctx.drawImage(centerImg, originX, originY, TILE_SIZE, TILE_SIZE);

    const neighbors: Array<[number, number]> = [];
    if (dx !== 0) neighbors.push([dx, 0]);
    if (dy !== 0) neighbors.push([0, dy]);
    if (dx !== 0 && dy !== 0) neighbors.push([dx, dy]);

    if (neighbors.length > 0) {
      const results = await Promise.all(
        neighbors.map(async ([ox, oy]) => ({
          ox,
          oy,
          img: await fetchTile(ZOOM, tileX + ox, tileY + oy),
        }))
      );
      for (const item of results) {
        if (item.img) {
          ctx.drawImage(
            item.img,
            originX + item.ox * TILE_SIZE,
            originY + item.oy * TILE_SIZE,
            TILE_SIZE,
            TILE_SIZE
          );
        }
      }
    }

    // Draw crisp red pin marker at exact center.
    const cx = size / 2;
    const cy = size / 2;

    ctx.save();
    // Pin drop shadow
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, 7, 3, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
    ctx.fill();

    // Teardrop pin shape
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.bezierCurveTo(cx - 12, cy - 12, cx - 12, cy - 26, cx, cy - 26);
    ctx.bezierCurveTo(cx + 12, cy - 26, cx + 12, cy - 12, cx, cy);
    ctx.closePath();
    ctx.fillStyle = "#dc2626";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Inner dot
    ctx.beginPath();
    ctx.arc(cx, cy - 16.5, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    // Tiny OSM attribution pill
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fillRect(0, size - 15, 44, 15);
    ctx.fillStyle = "#334155";
    ctx.font = "600 9px sans-serif";
    ctx.textBaseline = "middle";
    ctx.fillText("© OSM", 5, size - 7.5);

    return canvas;
  } catch {
    return null;
  }
}
