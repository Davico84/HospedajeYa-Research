import type { GeoPoint } from '../types/models';

/** Enlace oficial de Google Maps a unas coordenadas (abre cuando haya internet). */
export const googleMapsUrl = (g: GeoPoint) =>
  `https://www.google.com/maps/search/?api=1&query=${g.latitude},${g.longitude}`;

export const formatCoords = (g: GeoPoint) => `${g.latitude.toFixed(6)}, ${g.longitude.toFixed(6)}`;
