import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { BarChart } from '../components/BarChart';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { LineChart } from '../components/LineChart';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/SectionHeader';
import { StatTile } from '../components/StatTile';
import { useI18n } from '../i18n/I18nContext';
import { useApp } from '../state/AppContext';
import { colors, radius, space } from '../theme';
import { lastNDays, shortDate, weekdayShort } from '../utils/date';
import { avg, kcalForDate, workoutStreak, workoutsThisWeek, workoutVolume } from '../utils/stats';

export function ProgressScreen() {
  const { profile, meals, workouts, weights, addWeight } = useApp();
  const { language, t } = useI18n();
  const [weightInput, setWeightInput] = useState('');

  const sortedWeights = [...weights].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sortedWeights[sortedWeights.length - 1];
  const first = sortedWeights[0];
  const delta = latest && first ? latest.kg - first.kg : 0;

  const days = lastNDays(7);
  const kcalData = days.map((d) => ({
    label: weekdayShort(d, language),
    value: Math.round(kcalForDate(meals, d)),
  }));
  const volumeData = days.map((d) => ({
    label: weekdayShort(d, language),
    value: Math.round(
      workouts.filter((w) => w.date === d).reduce((s, w) => s + workoutVolume(w), 0),
    ),
  }));

  const week = workoutsThisWeek(workouts);
  const streak = workoutStreak(workouts);
  const weekVolume = week.reduce((s, w) => s + workoutVolume(w), 0);
  const kcalAvg = avg(kcalData.filter((d) => d.value > 0).map((d) => d.value));

  const saveWeight = () => {
    const n = parseFloat(weightInput.replace(',', '.'));
    if (Number.isFinite(n) && n > 0) {
      addWeight(n);
      setWeightInput('');
    }
  };

  const slice = sortedWeights.slice(-14);

  return (
    <Screen>
      <ScreenHeader title={t('progress.title')} subtitle={t('progress.subtitle')} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={styles.title}>{t('progress.weightTitle')}</Text>
          <Text style={{ color: delta <= 0 ? colors.green : colors.orange, fontWeight: '700', fontSize: 12 }}>
            {sortedWeights.length > 1
              ? `${delta > 0 ? '+' : ''}${delta.toFixed(1)} ${t('common.kg')}`
              : '—'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 4 }}>
          <Text style={{ color: colors.text, fontSize: 30, fontWeight: '800' }}>
            {latest ? latest.kg.toFixed(1) : '—'}
          </Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{t('common.kg')}</Text>
          {latest ? (
            <Text style={{ color: colors.dim, fontSize: 11, marginLeft: 6 }}>
              {shortDate(latest.date, language)}
            </Text>
          ) : null}
        </View>

        {slice.length > 1 ? (
          <>
            <LineChart
              points={slice.map((w) => ({ label: shortDate(w.date, language), value: w.kg }))}
              height={130}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={styles.axis}>{shortDate(slice[0].date, language)}</Text>
              <Text style={styles.axis}>{shortDate(slice[slice.length - 1].date, language)}</Text>
            </View>
          </>
        ) : (
          <Text style={{ color: colors.dim, fontSize: 12, marginTop: space.md }}>
            {t('progress.weightEmpty')}
          </Text>
        )}

        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center', marginTop: space.md }}>
          <TextInput
            value={weightInput}
            onChangeText={setWeightInput}
            placeholder={t('progress.weightPlaceholder')}
            placeholderTextColor={colors.dim}
            keyboardType="decimal-pad"
            onSubmitEditing={saveWeight}
            style={styles.weightInput}
          />
          <Button title={t('progress.save')} size="sm" onPress={saveWeight} />
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.md }}>
        <StatTile
          label={t('progress.weekWorkouts')}
          value={`${week.length}`}
          unit={`/ ${profile.weeklyWorkouts}`}
          accent={colors.lime}
          hint={t('home.streakHint', { n: streak })}
        />
        <StatTile
          label={t('progress.weekVolume')}
          value={weekVolume >= 1000 ? (weekVolume / 1000).toFixed(1) : `${Math.round(weekVolume)}`}
          unit={weekVolume >= 1000 ? t('common.tonnes') : t('common.kg')}
          accent={colors.purple}
          hint={t('progress.volumeHint')}
        />
      </View>

      <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.md }}>
        <StatTile
          label={t('progress.avgKcal')}
          value={kcalAvg > 0 ? `${Math.round(kcalAvg)}` : '—'}
          unit={t('common.kcal')}
          accent={colors.orange}
          hint={t('progress.kcalTarget', { n: profile.targetKcal })}
        />
        <StatTile
          label={t('progress.setsToday')}
          value={`${workouts
            .filter((w) => w.date === days[days.length - 1])
            .reduce(
              (s, w) =>
                s + w.exercises.reduce((a, ex) => a + ex.sets.filter((x) => x.done).length, 0),
              0,
            )}`}
          accent={colors.blue}
          hint={t('progress.setsHint')}
        />
      </View>

      <Card style={{ marginTop: space.md }}>
        <Text style={styles.title}>{t('progress.kcalChart')}</Text>
        <Text style={styles.sub}>{t('progress.kcalChartSub', { n: profile.targetKcal })}</Text>
        <View style={{ marginTop: space.md }}>
          <BarChart data={kcalData} color={colors.orange} target={profile.targetKcal} height={130} />
        </View>
      </Card>

      <Card style={{ marginTop: space.md }}>
        <Text style={styles.title}>{t('progress.volumeChart')}</Text>
        <Text style={styles.sub}>{t('progress.volumeChartSub')}</Text>
        <View style={{ marginTop: space.md }}>
          <BarChart
            data={volumeData}
            color={colors.lime}
            height={130}
            formatValue={(v) =>
              v >= 1000 ? `${(v / 1000).toFixed(1)}${t('common.tonnes')}` : `${Math.round(v)}`
            }
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.text, fontSize: 15, fontWeight: '700' },
  sub: { color: colors.dim, fontSize: 11, marginTop: 2 },
  axis: { color: colors.dim, fontSize: 10 },
  weightInput: {
    flex: 1,
    backgroundColor: colors.cardAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 14,
  },
});
