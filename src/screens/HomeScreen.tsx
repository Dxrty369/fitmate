import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { getCoachAdvice } from '../coach/coach';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Field, NumInput } from '../components/Field';
import { Icon } from '../components/Icon';
import { MacroRow } from '../components/MacroRow';
import { Ring } from '../components/Ring';
import { Screen } from '../components/Screen';
import { ScreenHeader, SectionHeader } from '../components/SectionHeader';
import { Sheet } from '../components/Sheet';
import { StatTile } from '../components/StatTile';
import { Stepper } from '../components/Stepper';
import { useI18n } from '../i18n/I18nContext';
import { LANGUAGES } from '../i18n/translations';
import { DEFAULT_SOURCE_ORDER, getSourcePrefs, setSourcePrefs, sourceLabel, type BarcodeSourceId } from '../data/foodSourcePrefs';
import { isHealthAvailable, isHealthSyncEnabled, requestHealthPermissions, setHealthSyncEnabled } from '../health/health';
import { ensureNotificationPermission } from '../notifications';
import { useApp } from '../state/AppContext';
import { colors, radius, space } from '../theme';
import type { Goal } from '../types';
import { targetsForGoal } from '../utils/calories';
import { dateKey, todayLabel } from '../utils/date';
import { mealsForDate, sumMacros, workoutStreak, workoutsThisWeek } from '../utils/stats';

const GOALS: { key: Goal; labelKey: 'goal.cut' | 'goal.recomp' | 'goal.bulk' }[] = [
  { key: 'cut', labelKey: 'goal.cut' },
  { key: 'recomp', labelKey: 'goal.recomp' },
  { key: 'bulk', labelKey: 'goal.bulk' },
];

export function HomeScreen({ goToTab }: { goToTab: (t: 'workout' | 'nutrition') => void }) {
  const {
    profile,
    meals,
    workouts,
    weights,
    activeWorkout,
    updateProfile,
    exportData,
    importData,
    reminders,
    updateReminders,
  } = useApp();
  const { language, setLanguage, t } = useI18n();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tipSeed, setTipSeed] = useState(0);
  const [sourcePrefs, setSourcePrefsState] = useState<BarcodeSourceId[]>(DEFAULT_SOURCE_ORDER);
  const [healthOn, setHealthOn] = useState(false);
  const [healthSupported, setHealthSupported] = useState(false);

  useEffect(() => {
    void getSourcePrefs().then(setSourcePrefsState);
    void isHealthSyncEnabled().then(setHealthOn);
    void isHealthAvailable().then(setHealthSupported);
  }, []);

  const toggleHealth = async (on: boolean) => {
    if (on) {
      const ok = await requestHealthPermissions();
      if (!ok) {
        Alert.alert(t('home.healthDeniedTitle'), t('home.healthDeniedDesc'));
        return;
      }
    }
    setHealthOn(on);
    await setHealthSyncEnabled(on);
  };

  const saveSources = (ids: BarcodeSourceId[]) => {
    setSourcePrefsState(ids);
    void setSourcePrefs(ids);
  };

  const toggleSource = (id: BarcodeSourceId, on: boolean) => {
    saveSources(on ? [...sourcePrefs, id] : sourcePrefs.filter((x) => x !== id));
  };

  const moveSource = (id: BarcodeSourceId, dir: -1 | 1) => {
    const i = sourcePrefs.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= sourcePrefs.length) return;
    const next = [...sourcePrefs];
    [next[i], next[j]] = [next[j], next[i]];
    saveSources(next);
  };

  const totals = useMemo(() => sumMacros(mealsForDate(meals, dateKey())), [meals]);
  const advice = useMemo(
    () => getCoachAdvice({ profile, meals, workouts, weights, seed: tipSeed }),
    [profile, meals, workouts, weights, tipSeed],
  );
  const week = workoutsThisWeek(workouts);
  const streak = workoutStreak(workouts);
  const sortedWeights = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const lastWeight = sortedWeights[sortedWeights.length - 1];

  const over = totals.kcal > profile.targetKcal;
  const remaining = Math.max(0, profile.targetKcal - totals.kcal);

  const handleExport = async () => {
    try {
      const shared = await exportData();
      if (!shared) {
        Alert.alert('', t('home.shareUnavailable'));
      }
    } catch {
      Alert.alert('', t('home.exportFailed'));
    }
  };

  const handleImport = () => {
    Alert.alert(t('home.importTitle'), t('home.importDesc'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('home.importAction'),
        onPress: async () => {
          try {
            const result = await importData();
            if (result === 'imported') {
              Alert.alert('', t('home.imported'));
            } else if (result === 'invalid') {
              Alert.alert('', t('home.importInvalid'));
            }
          } catch {
            Alert.alert('', t('home.importFailed'));
          }
        },
      },
    ]);
  };

  const toggleReminder = async (
    kind: 'workout' | 'meal',
    on: boolean,
  ) => {
    if (on && !(await ensureNotificationPermission(language))) {
      Alert.alert(t('home.permissionTitle'), t('home.permissionDesc'));
      return;
    }
    updateReminders(kind === 'workout' ? { workoutEnabled: on } : { mealEnabled: on });
  };

  return (
    <Screen>
      <ScreenHeader
        title={t('home.greeting', { name: profile.name || t('home.defaultName') })}
        subtitle={todayLabel(language)}
        right={
          <Pressable onPress={() => setSettingsOpen(true)} style={styles.goalsBtn}>
            <Icon name="scale" size={15} color={colors.muted} />
            <Text style={styles.goalsText}>{t('home.goals')}</Text>
          </Pressable>
        }
      />

      {activeWorkout ? (
        <Pressable onPress={() => goToTab('workout')} style={{ marginBottom: space.md }}>
          <Card
            style={{
              borderColor: 'rgba(200,245,66,0.45)',
              backgroundColor: colors.limeSoft,
              flexDirection: 'row',
              alignItems: 'center',
              gap: space.md,
              padding: space.md,
            }}
          >
            <Icon name="dumbbell" size={20} color={colors.lime} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.lime, fontWeight: '700', fontSize: 14 }}>
                {t('home.activeWorkout')}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }} numberOfLines={1}>
                {t('home.activeWorkoutHint', { name: activeWorkout.name })}
              </Text>
            </View>
            <Icon name="chevron" size={14} color={colors.lime} />
          </Card>
        </Pressable>
      ) : null}

      <Card>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{t('home.caloriesToday')}</Text>
          <Text style={styles.cardMeta}>
            {Math.round(totals.kcal)} / {profile.targetKcal}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg, marginTop: space.md }}>
          <Ring
            size={132}
            stroke={11}
            value={totals.kcal}
            max={profile.targetKcal}
            color={over ? colors.orange : colors.lime}
          >
            <Text
              style={{
                color: over ? colors.orange : colors.text,
                fontSize: 24,
                fontWeight: '800',
              }}
            >
              {Math.round(over ? totals.kcal - profile.targetKcal : remaining)}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 10, marginTop: 2 }}>
              {over ? t('home.overTarget') : t('home.remaining')}
            </Text>
          </Ring>
          <View style={{ flex: 1, gap: space.md }}>
            <MacroRow label={t('home.protein')} value={totals.protein} target={profile.targetProtein} color={colors.lime} />
            <MacroRow label={t('home.fat')} value={totals.fat} target={profile.targetFat} color={colors.orange} />
            <MacroRow label={t('home.carbs')} value={totals.carbs} target={profile.targetCarbs} color={colors.blue} />
          </View>
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.md }}>
        <StatTile
          label={t('home.weekWorkouts')}
          value={`${week.length}`}
          unit={`/ ${profile.weeklyWorkouts}`}
          accent={colors.lime}
          hint={t('home.streakHint', { n: streak })}
        />
        <StatTile
          label={t('home.weight')}
          value={lastWeight ? lastWeight.kg.toFixed(1) : '—'}
          unit={t('common.kg')}
          accent={colors.blue}
          hint={t('home.weightHint')}
        />
      </View>

      <Card style={{ marginTop: space.md, borderColor: 'rgba(200,245,66,0.35)' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Icon name="sparkle" size={16} color={colors.lime} />
          <Text style={[styles.cardTitle, { color: colors.lime }]}>{t('home.coach')}</Text>
          <View style={{ marginLeft: 'auto' }}>
            <Chip label={t(advice.tag.key, advice.tag.params)} tone="lime" />
          </View>
        </View>
        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '800', marginTop: space.md }}>
          {t(advice.headline.key, advice.headline.params)}
        </Text>
        <View style={{ gap: space.sm, marginTop: space.sm }}>
          {advice.tips.map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 8 }}>
              <Text style={{ color: colors.lime, fontWeight: '800' }}>›</Text>
              <Text style={{ color: colors.muted, fontSize: 13, lineHeight: 19, flex: 1 }}>
                {t(tip.key, tip.params)}
              </Text>
            </View>
          ))}
        </View>
        <Button
          title={t('home.refreshAdvice')}
          variant="ghost"
          size="sm"
          onPress={() => setTipSeed((s) => s + 1)}
          style={{ marginTop: space.md }}
        />
      </Card>

      <SectionHeader title={t('home.quickActions')} />
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Button title={t('home.workoutAction')} onPress={() => goToTab('workout')} style={{ flex: 1 }} full />
        <Button
          title={t('home.addFoodAction')}
          variant="secondary"
          onPress={() => goToTab('nutrition')}
          style={{ flex: 1 }}
          full
        />
      </View>

      <Sheet visible={settingsOpen} onClose={() => setSettingsOpen(false)} title={t('home.settingsTitle')}>
        <Field
          label={t('home.name')}
          value={profile.name}
          onChangeText={(name) => updateProfile({ name })}
          placeholder={t('home.namePlaceholder')}
        />
        <Text style={styles.sheetLabel}>{t('home.goal')}</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: space.md, flexWrap: 'wrap' }}>
          {GOALS.map((g) => (
            <Chip
              key={g.key}
              label={t(g.labelKey)}
              active={profile.goal === g.key}
              onPress={() => updateProfile({ goal: g.key })}
            />
          ))}
        </View>

        <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.body')}</Text>
        <TargetRow label={t('home.height')}>
          <NumInput
            value={profile.heightCm}
            width={70}
            suffix={t('common.cm')}
            onCommit={(v) => updateProfile({ heightCm: v })}
          />
        </TargetRow>
        <TargetRow label={t('home.weightKg')}>
          <NumInput
            value={profile.weightKg}
            width={70}
            suffix={t('common.kg')}
            onCommit={(v) => updateProfile({ weightKg: v })}
          />
        </TargetRow>
        <TargetRow label={t('home.age')}>
          <NumInput
            value={profile.age}
            width={70}
            suffix={t('common.years')}
            onCommit={(v) => updateProfile({ age: v })}
          />
        </TargetRow>
        <TargetRow label={t('home.sex')}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Chip
              label={t('home.sexMale')}
              active={profile.sex === 'male'}
              onPress={() => updateProfile({ sex: 'male' })}
            />
            <Chip
              label={t('home.sexFemale')}
              active={profile.sex === 'female'}
              onPress={() => updateProfile({ sex: 'female' })}
            />
          </View>
        </TargetRow>
        <Button
          title={t('home.calcKcal')}
          variant="secondary"
          full
          onPress={() => {
            if (profile.weightKg <= 0 || profile.heightCm <= 0 || profile.age <= 0) {
              Alert.alert(t('home.calcMissingTitle'), t('home.calcMissingDesc'));
              return;
            }
            const next = targetsForGoal(profile.goal, profile);
            updateProfile({
              targetKcal: next.kcal,
              targetProtein: next.protein,
              targetFat: next.fat,
              targetCarbs: next.carbs,
            });
          }}
          style={{ marginTop: space.md }}
        />
        <TargetRow label={t('home.targetKcal')}>
          <Stepper value={profile.targetKcal} step={50} min={1000} max={5000} onChange={(v) => updateProfile({ targetKcal: v })} />
        </TargetRow>
        <TargetRow label={t('home.targetProtein')}>
          <Stepper value={profile.targetProtein} step={5} min={40} max={400} onChange={(v) => updateProfile({ targetProtein: v })} />
        </TargetRow>
        <TargetRow label={t('home.targetFat')}>
          <Stepper value={profile.targetFat} step={5} min={20} max={250} onChange={(v) => updateProfile({ targetFat: v })} />
        </TargetRow>
        <TargetRow label={t('home.targetCarbs')}>
          <Stepper value={profile.targetCarbs} step={10} min={30} max={700} onChange={(v) => updateProfile({ targetCarbs: v })} />
        </TargetRow>
        <TargetRow label={t('home.targetWorkouts')}>
          <Stepper value={profile.weeklyWorkouts} step={1} min={1} max={7} onChange={(v) => updateProfile({ weeklyWorkouts: v })} />
        </TargetRow>

        <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.reminders')}</Text>
        <ReminderRow
          label={t('home.reminderWorkout')}
          enabled={reminders.workoutEnabled}
          onToggle={(on) => void toggleReminder('workout', on)}
          hour={reminders.workoutHour}
          minute={reminders.workoutMinute}
          onHour={(h) => updateReminders({ workoutHour: h })}
          onMinute={(m) => updateReminders({ workoutMinute: m })}
        />
        <ReminderRow
          label={t('home.reminderMeal')}
          enabled={reminders.mealEnabled}
          onToggle={(on) => void toggleReminder('meal', on)}
          hour={reminders.mealHour}
          minute={reminders.mealMinute}
          onHour={(h) => updateReminders({ mealHour: h })}
          onMinute={(m) => updateReminders({ mealMinute: m })}
        />

        <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.language')}</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {LANGUAGES.map((l) => (
            <Chip
              key={l.code}
              label={l.label}
              active={language === l.code}
              onPress={() => setLanguage(l.code)}
            />
          ))}
        </View>

        <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.foodSources')}</Text>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, marginBottom: space.sm }}>
          {t('home.foodSourcesDesc')}
        </Text>
        {DEFAULT_SOURCE_ORDER.map((id) => {
          const enabled = sourcePrefs.includes(id);
          const index = sourcePrefs.indexOf(id);
          return (
            <View key={id} style={styles.sourceRow}>
              <Switch
                value={enabled}
                onValueChange={(on) => toggleSource(id, on)}
                trackColor={{ false: colors.cardAlt, true: colors.lime }}
                thumbColor={enabled ? colors.onAccent : colors.muted}
              />
              <Text style={{ color: enabled ? colors.text : colors.dim, fontSize: 13, flex: 1 }}>
                {sourceLabel(id)}
              </Text>
              {enabled ? (
                <View style={{ flexDirection: 'row', gap: space.lg }}>
                  <Pressable
                    onPress={() => moveSource(id, -1)}
                    disabled={index <= 0}
                    hitSlop={10}
                    accessibilityLabel={t('home.moveUp')}
                  >
                    <Text style={{ color: index <= 0 ? colors.dim : colors.muted, fontSize: 15 }}>↑</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => moveSource(id, 1)}
                    disabled={index >= sourcePrefs.length - 1}
                    hitSlop={10}
                    accessibilityLabel={t('home.moveDown')}
                  >
                    <Text
                      style={{
                        color: index >= sourcePrefs.length - 1 ? colors.dim : colors.muted,
                        fontSize: 15,
                      }}
                    >
                      ↓
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          );
        })}
        <Text style={{ color: colors.dim, fontSize: 10, lineHeight: 14, marginTop: space.sm }}>
          {t('home.foodSourcesAttribution')}
        </Text>

        {healthSupported ? (
          <>
            <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.health')}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, flex: 1 }}>
                {t('home.healthDesc')}
              </Text>
              <Switch
                value={healthOn}
                onValueChange={(on) => void toggleHealth(on)}
                trackColor={{ false: colors.cardAlt, true: colors.lime }}
                thumbColor={healthOn ? colors.onAccent : colors.muted}
              />
            </View>
          </>
        ) : null}

        <Text style={[styles.sheetLabel, { marginTop: space.lg }]}>{t('home.backup')}</Text>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17, marginBottom: space.sm }}>
          {t('home.backupDesc')}
        </Text>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Button title={t('home.export')} size="sm" onPress={handleExport} />
          <Button title={t('home.import')} size="sm" variant="secondary" onPress={handleImport} />
        </View>

        <Button title={t('common.done')} onPress={() => setSettingsOpen(false)} full style={{ marginTop: space.lg }} />
      </Sheet>
    </Screen>
  );
}

function TargetRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.targetRow}>
      <Text style={{ color: colors.muted, fontSize: 13 }}>{label}</Text>
      {children}
    </View>
  );
}

function ReminderRow({
  label,
  enabled,
  onToggle,
  hour,
  minute,
  onHour,
  onMinute,
}: {
  label: string;
  enabled: boolean;
  onToggle: (on: boolean) => void;
  hour: number;
  minute: number;
  onHour: (h: number) => void;
  onMinute: (m: number) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.reminderRow}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ color: colors.text, fontSize: 13 }}>{label}</Text>
        <Switch
          value={enabled}
          onValueChange={onToggle}
          trackColor={{ false: colors.cardAlt, true: colors.lime }}
          thumbColor={enabled ? colors.onAccent : colors.muted}
        />
      </View>
      {enabled ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.sm }}>
          <Stepper value={hour} min={0} max={23} onChange={onHour} format={(v) => String(v).padStart(2, '0')} />
          <Text style={{ color: colors.muted, fontSize: 14, fontWeight: '700' }}>:</Text>
          <Stepper value={minute} min={0} max={45} step={15} onChange={onMinute} format={(v) => String(v).padStart(2, '0')} />
          <Text style={{ color: colors.dim, fontSize: 11 }}>{t('home.daily')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  goalsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 7,
    marginTop: 4,
  },
  goalsText: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { color: colors.text, fontSize: 15, fontWeight: '700' },
  cardMeta: { color: colors.muted, fontSize: 12, fontWeight: '600' },
  sheetLabel: { color: colors.muted, fontSize: 12, fontWeight: '600', marginBottom: 6 },
  targetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  sourceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  reminderRow: {
    paddingVertical: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
});
