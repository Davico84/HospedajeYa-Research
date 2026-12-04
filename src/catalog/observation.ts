import type { Option } from '../utils/options';
import type { ObservationCategory } from '../types/models';

/** Categorías del Instrumento D (ver catalog.md). */
export const OBSERVATION_CATEGORIES: (Option & { value: ObservationCategory })[] = [
  { value: 'reservas', label: 'Reservas' },
  { value: 'habitaciones', label: 'Habitaciones' },
  { value: 'tarifas', label: 'Tarifas' },
  { value: 'pagos', label: 'Pagos' },
  { value: 'recepcion', label: 'Recepción' },
  { value: 'limpieza', label: 'Limpieza' },
  { value: 'reportes', label: 'Reportes' },
  { value: 'tecnologia', label: 'Tecnología' },
  { value: 'otros', label: 'Otros' },
];

export function categoryLabel(category: ObservationCategory, other?: string): string {
  const label = OBSERVATION_CATEGORIES.find((c) => c.value === category)?.label ?? category;
  return category === 'otros' && other ? `${label} (${other})` : label;
}
