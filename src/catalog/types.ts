import type { LucideIcon } from 'lucide-react';
import type { AnswerValue, InstrumentId } from '../types/models';
import type { Option } from '../utils/options';

/**
 * Catálogo declarativo: el formulario, la validación, el progreso, las reglas condicionales,
 * el CSV y las estadísticas leen la misma definición de cada pregunta.
 */
export type QuestionType =
  | 'single' // una opción (string)
  | 'multi' // varias opciones (string[])
  | 'frequency' // escala de frecuencia común (string)
  | 'scale' // 1..5 (number)
  | 'yesno' // boolean
  | 'text' // texto corto (string)
  | 'longtext' // texto largo (string)
  | 'number' // entero (number)
  | 'months' // meses '1'..'12' (string[])
  | 'matrix'; // filas con la misma escala (Record<fila, opción>)

/** Regla de visibilidad sobre las respuestas ya dadas. */
export type Condition =
  | { q: string; includes: string[] } // multi o single: contiene alguna de las opciones
  | { q: string; notIn: string[] } // respondida y distinta de esas opciones
  | { q: string; equals: string | boolean }
  | { q: string; gte: number }
  | { q: string; answered: true }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition };

export interface Question {
  /** Id estable: es la clave en `answers` y la columna del CSV (b2.1, c10…). */
  id: string;
  type: QuestionType;
  label: string;
  /** Indicación para el investigador (p. ej. "no leer la lista en voz alta"). */
  help?: string;
  options?: Option[];
  /** Opciones que desmarcan a las demás (p. ej. "Ninguno"). */
  exclusive?: string[];
  /** Valor de opción que pide especificar en texto (se guarda en `${id}.otro`). */
  otherValue?: string;
  /** Muestra una nota opcional (texto = etiqueta de la nota). */
  note?: string;
  required?: boolean;
  showIf?: Condition;
  /** matrix: filas. */
  rows?: Option[];
  /** single: limita las opciones a las marcadas en otra pregunta multi. */
  optionsFrom?: string;
  /** Con `optionsFrom`: opciones fijas que se ofrecen siempre, al final (p. ej. "Nada"). */
  extraOptions?: Option[];
  /**
   * Respuesta sugerida a partir de las demás: se precarga al abrir el bloque si la pregunta está
   * vacía, y el investigador la revisa (p. ej. problemas mencionados en el cierre).
   */
  suggest?: (answers: Record<string, AnswerValue>) => string[];
  /** number: rango permitido. */
  min?: number;
  max?: number;
  /** Etiquetas de los extremos de la escala. */
  scaleLabels?: [string, string];
}

export interface Block {
  id: string;
  /** Nombre corto para la pestaña. */
  short: string;
  title: string;
  icon: LucideIcon;
  questions: Question[];
  /**
   * Bloque de validación comercial: se habilita después de recorrer los anteriores, para no
   * hablar de precio antes de entender el problema.
   */
  final?: boolean;
}

export interface InstrumentDef {
  id: InstrumentId;
  title: string;
  /** Sube cuando cambian preguntas u opciones (se guarda en cada entrevista). */
  version: number;
  blocks: Block[];
}

export const otherKey = (id: string) => `${id}.otro`;
