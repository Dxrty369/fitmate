import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { pickBackup, shareBackup, type ImportResult } from '../backup';
import { exerciseById } from '../data/exercises';
import { syncWeightToHealth, syncWorkoutToHealth } from '../health/health';
import { useI18n } from '../i18n/I18nContext';
import {
  DEFAULT_REMINDERS,
  syncReminders,
  type ReminderSettings,
} from '../notifications';
import { KEYS, storage } from '../storage';
import type {
  ExerciseEntry,
  MealEntry,
  Profile,
  SetEntry,
  WeightEntry,
  WorkoutPlan,
  WorkoutSession,
} from '../types';
import { dateKey } from '../utils/date';

const DEFAULT_PROFILE: Profile = {
  name: '',
  goal: 'recomp',
  heightCm: 175,
  weightKg: 70,
  age: 30,
  sex: 'male',
  targetKcal: 2200,
  targetProtein: 140,
  targetFat: 70,
  targetCarbs: 250,
  weeklyWorkouts: 3,
};

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeEntry(exerciseId: string, setsCount = 3, reps = 10): ExerciseEntry {
  const ex = exerciseById(exerciseId);
  return {
    id: uid(),
    exerciseId,
    name: ex?.name ?? exerciseId,
    muscle: ex?.muscle ?? 'Все тіло',
    sets: Array.from({ length: setsCount }, () => ({ id: uid(), weight: 0, reps, done: false })),
  };
}

interface AppApi {
  loaded: boolean;
  profile: Profile;
  meals: MealEntry[];
  workouts: WorkoutSession[];
  weights: WeightEntry[];
  activeWorkout: WorkoutSession | null;

  updateProfile: (patch: Partial<Profile>) => void;
  addWeight: (kg: number) => void;

  startWorkout: (plan?: WorkoutPlan) => void;
  addExerciseToWorkout: (exerciseId: string) => void;
  addSet: (entryId: string) => void;
  updateSet: (entryId: string, setId: string, patch: Partial<SetEntry>) => void;
  toggleSet: (entryId: string, setId: string) => void;
  removeSet: (entryId: string, setId: string) => void;
  removeExercise: (entryId: string) => void;
  finishWorkout: () => void;
  cancelWorkout: () => void;
  removeWorkout: (id: string) => void;

  addMeal: (meal: Omit<MealEntry, 'id' | 'date'>) => void;
  addMeals: (meals: Omit<MealEntry, 'id' | 'date'>[]) => void;
  removeMeal: (id: string) => void;

  exportData: () => Promise<boolean>;
  importData: () => Promise<ImportResult>;

  reminders: ReminderSettings;
  updateReminders: (patch: Partial<ReminderSettings>) => void;
}

const AppContext = createContext<AppApi | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { language, t } = useI18n();
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [meals, setMeals] = useState<MealEntry[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutSession[]>([]);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [reminders, setReminders] = useState<ReminderSettings>(DEFAULT_REMINDERS);

  useEffect(() => {
    (async () => {
      const [p, m, w, we, a, r] = await Promise.all([
        storage.get<Profile>(KEYS.profile),
        storage.get<MealEntry[]>(KEYS.meals),
        storage.get<WorkoutSession[]>(KEYS.workouts),
        storage.get<WeightEntry[]>(KEYS.weights),
        storage.get<WorkoutSession>(KEYS.activeWorkout),
        storage.get<ReminderSettings>(KEYS.reminders),
      ]);
      if (p) setProfile({ ...DEFAULT_PROFILE, ...p });
      if (m) setMeals(m);
      if (w) setWorkouts(w);
      if (we) setWeights(we);
      if (a) setActiveWorkout(a);
      if (r) setReminders({ ...DEFAULT_REMINDERS, ...r });
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (loaded) void storage.set(KEYS.profile, profile);
  }, [loaded, profile]);
  useEffect(() => {
    if (loaded) void storage.set(KEYS.meals, meals);
  }, [loaded, meals]);
  useEffect(() => {
    if (loaded) void storage.set(KEYS.workouts, workouts);
  }, [loaded, workouts]);
  useEffect(() => {
    if (loaded) void storage.set(KEYS.weights, weights);
  }, [loaded, weights]);
  useEffect(() => {
    if (loaded) void storage.set(KEYS.activeWorkout, activeWorkout);
  }, [loaded, activeWorkout]);

  useEffect(() => {
    if (!loaded) return;
    void storage.set(KEYS.reminders, reminders);
    void syncReminders(reminders, language);
  }, [loaded, reminders, language]);

  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const addWeight = useCallback((kg: number) => {
    if (!Number.isFinite(kg) || kg <= 0) return;
    const today = dateKey();
    setWeights((prev) => {
      const rest = prev.filter((w) => w.date !== today);
      return [...rest, { id: uid(), date: today, kg }].sort((a, b) => a.date.localeCompare(b.date));
    });
    void syncWeightToHealth(kg);
  }, []);

  const startWorkout = useCallback(
    (plan?: WorkoutPlan) => {
      const exercises = plan
        ? plan.exercises.map((pe) => {
            const parsed = parseInt(pe.reps, 10);
            return makeEntry(pe.exerciseId, pe.sets, Number.isFinite(parsed) ? parsed : 10);
          })
        : [];
      setActiveWorkout({
        id: uid(),
        date: dateKey(),
        name: plan ? plan.title : t('workout.freeName'),
        planId: plan?.id,
        exercises,
        completed: false,
        startedAt: Date.now(),
      });
    },
    [t],
  );

  const addExerciseToWorkout = useCallback((exerciseId: string) => {
    setActiveWorkout((prev) =>
      prev ? { ...prev, exercises: [...prev.exercises, makeEntry(exerciseId)] } : prev,
    );
  }, []);

  const addSet = useCallback((entryId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) => {
          if (ex.id !== entryId) return ex;
          const last = ex.sets[ex.sets.length - 1];
          return {
            ...ex,
            sets: [
              ...ex.sets,
              { id: uid(), weight: last?.weight ?? 0, reps: last?.reps ?? 10, done: false },
            ],
          };
        }),
      };
    });
  }, []);

  const updateSet = useCallback((entryId: string, setId: string, patch: Partial<SetEntry>) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id !== entryId
            ? ex
            : { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...patch } : s)) },
        ),
      };
    });
  }, []);

  const toggleSet = useCallback((entryId: string, setId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id !== entryId
            ? ex
            : { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, done: !s.done } : s)) },
        ),
      };
    });
  }, []);

  const removeSet = useCallback((entryId: string, setId: string) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        exercises: prev.exercises.map((ex) =>
          ex.id !== entryId ? ex : { ...ex, sets: ex.sets.filter((s) => s.id !== setId) },
        ),
      };
    });
  }, []);

  const removeExercise = useCallback((entryId: string) => {
    setActiveWorkout((prev) =>
      prev ? { ...prev, exercises: prev.exercises.filter((ex) => ex.id !== entryId) } : prev,
    );
  }, []);

  const finishWorkout = useCallback(() => {
    if (!activeWorkout) return;
    const cleaned: WorkoutSession = {
      ...activeWorkout,
      exercises: activeWorkout.exercises.filter((ex) => ex.sets.length > 0),
      completed: true,
      finishedAt: Date.now(),
    };
    if (cleaned.exercises.length > 0) {
      setWorkouts((prev) => [cleaned, ...prev]);
      void syncWorkoutToHealth({
        name: cleaned.name,
        startedAt: cleaned.startedAt,
        finishedAt: cleaned.finishedAt ?? Date.now(),
      });
    }
    setActiveWorkout(null);
  }, [activeWorkout]);

  const cancelWorkout = useCallback(() => setActiveWorkout(null), []);

  const removeWorkout = useCallback((id: string) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
  }, []);

  const addMeal = useCallback((meal: Omit<MealEntry, 'id' | 'date'>) => {
    setMeals((prev) => [...prev, { ...meal, id: uid(), date: dateKey() }]);
  }, []);

  const addMeals = useCallback((list: Omit<MealEntry, 'id' | 'date'>[]) => {
    const date = dateKey();
    setMeals((prev) => [...prev, ...list.map((m) => ({ ...m, id: uid(), date }))]);
  }, []);

  const removeMeal = useCallback((id: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const updateReminders = useCallback((patch: Partial<ReminderSettings>) => {
    setReminders((prev) => ({ ...prev, ...patch }));
  }, []);

  const exportData = useCallback(async () => {
    return shareBackup(
      {
        app: 'fitmate',
        version: 1,
        exportedAt: new Date().toISOString(),
        profile,
        meals,
        workouts,
        weights,
        activeWorkout,
      },
      t('home.exportDialogTitle'),
    );
  }, [profile, meals, workouts, weights, activeWorkout, t]);

  const importData = useCallback(async (): Promise<ImportResult> => {
    const backup = await pickBackup();
    if (backup === null) return 'canceled';
    if (backup === 'invalid') return 'invalid';
    setProfile({ ...DEFAULT_PROFILE, ...backup.profile });
    setMeals(backup.meals);
    setWorkouts(backup.workouts);
    setWeights(backup.weights);
    setActiveWorkout(backup.activeWorkout ?? null);
    return 'imported';
  }, []);

  const value = useMemo<AppApi>(
    () => ({
      loaded,
      profile,
      meals,
      workouts,
      weights,
      activeWorkout,
      updateProfile,
      addWeight,
      startWorkout,
      addExerciseToWorkout,
      addSet,
      updateSet,
      toggleSet,
      removeSet,
      removeExercise,
      finishWorkout,
      cancelWorkout,
      removeWorkout,
      addMeal,
      addMeals,
      removeMeal,
      exportData,
      importData,
      reminders,
      updateReminders,
    }),
    [
      loaded, profile, meals, workouts, weights, activeWorkout,
      updateProfile, addWeight, startWorkout, addExerciseToWorkout, addSet,
      updateSet, toggleSet, removeSet, removeExercise, finishWorkout,
      cancelWorkout, removeWorkout, addMeal, addMeals, removeMeal,
      exportData, importData, reminders, updateReminders,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppApi {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
