import type { MuscleGroup } from '../types';

export type Region =
  // front
  | 'delts'
  | 'chest'
  | 'biceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'adductors'
  | 'shins'
  // back
  | 'traps'
  | 'lats'
  | 'lowerBack'
  | 'triceps'
  | 'glutes'
  | 'hamstrings'
  | 'calves';

export const MUSCLE_TARGETS: Record<MuscleGroup, Region[]> = {
  'Груди': ['chest'],
  'Спина': ['traps', 'lats', 'lowerBack'],
  'Ноги': ['quads', 'adductors', 'glutes', 'hamstrings', 'calves', 'shins'],
  'Плечі': ['delts'],
  'Руки': ['biceps', 'triceps', 'forearms'],
  'Прес': ['abs', 'obliques'],
  'Все тіло': [
    'delts', 'chest', 'biceps', 'forearms', 'abs', 'obliques', 'quads', 'adductors', 'shins',
    'traps', 'lats', 'lowerBack', 'triceps', 'glutes', 'hamstrings', 'calves',
  ],
  'Кардіо': ['quads', 'calves', 'delts', 'forearms'],
};
