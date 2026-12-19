import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { BarcodeScannerModal } from '../components/BarcodeScanner';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Chip } from '../components/Chip';
import { Field } from '../components/Field';
import { Icon } from '../components/Icon';
import { MacroRow } from '../components/MacroRow';
import { Ring } from '../components/Ring';
import { Screen } from '../components/Screen';
import { ScreenHeader } from '../components/SectionHeader';
import { Sheet } from '../components/Sheet';
import { Stepper } from '../components/Stepper';
import { FOODS } from '../data/foods';
import { getFavoriteFoods, getRecentFoods, pushRecentFood, toggleFavoriteFood } from '../data/foodLibrary';
import { getSavedMeals, removeSavedMeal, saveMeal, type SavedMeal } from '../data/savedMeals';
import { sourceLabel } from '../data/foodSourcePrefs';
import { fetchFoodByBarcode, searchFoodsByName } from '../data/foodSources';
import { searchNationalTables } from '../data/nationalTables';
import { localizedFood } from '../i18n/content';
import { useI18n } from '../i18n/I18nContext';
import type { TranslationKey } from '../i18n/translations';
import { useApp } from '../state/AppContext';
import { colors, radius, space } from '../theme';
import type { FoodItem, MealType } from '../types';
import { normalizeBarcode } from '../utils/barcode';
import { addDays, dateKey, todayLabel } from '../utils/date';
import { mealsForDate, sumMacros } from '../utils/stats';

const MEAL_META: { key: MealType; labelKey: TranslationKey; color: string }[] = [
  { key: 'breakfast', labelKey: 'meal.breakfast', color: colors.orange },
  { key: 'lunch', labelKey: 'meal.lunch', color: colors.lime },
  { key: 'dinner', labelKey: 'meal.dinner', color: colors.blue },
  { key: 'snack', labelKey: 'meal.snack', color: colors.purple },
];

export function NutritionScreen() {
  const { profile, meals, removeMeal, addMeals } = useApp();
  const { language, t } = useI18n();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetSeq, setSheetSeq] = useState(0);
  const [initialType, setInitialType] = useState<MealType>('breakfast');
  const [initialFood, setInitialFood] = useState<FoodItem | null>(null);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [lookupBusy, setLookupBusy] = useState(false);

  const today = dateKey();
  const todayMeals = useMemo(() => mealsForDate(meals, today), [meals, today]);
  const yesterdayMeals = useMemo(
    () => mealsForDate(meals, addDays(today, -1)),
    [meals, today],
  );
  const totals = useMemo(() => sumMacros(todayMeals), [todayMeals]);
  const over = totals.kcal > profile.targetKcal;

  const copyYesterday = () => {
    addMeals(yesterdayMeals.map(({ id: _id, date: _date, ...meal }) => meal));
  };

  const openAdd = (type: MealType) => {
    setInitialFood(null);
    setInitialType(type);
    setSheetSeq((n) => n + 1);
    setSheetOpen(true);
  };

  const handleBarcode = async (raw: string) => {
    const barcode = normalizeBarcode(raw);
    if (!barcode) {
      Alert.alert(t('scanner.invalidTitle'), t('scanner.invalidDesc'));
      return;
    }
    setLookupBusy(true);
    try {
      const product = await fetchFoodByBarcode(
        barcode,
        t('nutrition.productFallback', { code: barcode }),
      );
      if (product) {
        setScannerOpen(false);
        setInitialFood(product);
        setInitialType(suggestMealType());
        setSheetSeq((n) => n + 1);
        setSheetOpen(true);
      } else {
        // сканер лишається відкритим - можна одразу відсканувати інший продукт
        Alert.alert(
          t('nutrition.notFoundTitle'),
          t('nutrition.notFoundDesc', { code: barcode }),
        );
      }
    } catch {
      Alert.alert(t('nutrition.scanErrorTitle'), t('nutrition.scanErrorDesc'));
    } finally {
      setLookupBusy(false);
    }
  };

  return (
    <Screen>
      <ScreenHeader title={t('nutrition.title')} subtitle={todayLabel(language)} />

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <Ring
            size={96}
            stroke={9}
            value={totals.kcal}
            max={profile.targetKcal}
            color={over ? colors.orange : colors.lime}
          >
            <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
              {Math.round(totals.kcal)}
            </Text>
            <Text style={{ color: colors.muted, fontSize: 9 }}>{t('common.kcal')}</Text>
          </Ring>
          <View style={{ flex: 1, gap: 8 }}>
            <MacroRow label={t('home.protein')} value={totals.protein} target={profile.targetProtein} color={colors.lime} />
            <MacroRow label={t('home.fat')} value={totals.fat} target={profile.targetFat} color={colors.orange} />
            <MacroRow label={t('home.carbs')} value={totals.carbs} target={profile.targetCarbs} color={colors.blue} />
          </View>
        </View>
      </Card>

      <Button
        title={t('nutrition.scanBarcode')}
        variant="ghost"
        icon={<Icon name="scan" size={16} color={colors.text} />}
        onPress={() => setScannerOpen(true)}
        full
        style={{ marginTop: space.md }}
      />

      {MEAL_META.map((meta) => {
        const entries = todayMeals.filter((m) => m.mealType === meta.key);
        const kcal = entries.reduce((s, m) => s + m.kcal, 0);
        return (
          <Card key={meta.key} style={{ marginTop: space.md, padding: space.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={[styles.dot, { backgroundColor: meta.color }]} />
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 15, flex: 1 }}>
                {t(meta.labelKey)}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600' }}>
                {Math.round(kcal)} {t('common.kcal')}
              </Text>
              <Pressable onPress={() => openAdd(meta.key)} hitSlop={8} style={styles.addBtn}>
                <Icon name="plus" size={13} color={colors.lime} />
              </Pressable>
            </View>
            {entries.length === 0 ? (
              <Text style={{ color: colors.dim, fontSize: 12, marginTop: 8 }}>
                {t('nutrition.emptyMeal')}
              </Text>
            ) : (
              <View style={{ marginTop: 8, gap: 2 }}>
                {entries.map((m) => (
                  <View key={m.id} style={styles.mealRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 13 }} numberOfLines={1}>
                        {m.name}
                      </Text>
                      <Text style={{ color: colors.dim, fontSize: 10, marginTop: 1 }}>
                        {t('nutrition.macrosShort', {
                          p: Math.round(m.protein),
                          f: Math.round(m.fat),
                          c: Math.round(m.carbs),
                        })}
                      </Text>
                    </View>
                    <Text style={{ color: colors.muted, fontSize: 12, fontWeight: '600' }}>
                      {Math.round(m.kcal)}
                    </Text>
                    <Pressable onPress={() => removeMeal(m.id)} hitSlop={8}>
                      <Icon name="close" size={11} color={colors.dim} />
                    </Pressable>
                  </View>
                ))}
              </View>
            )}
          </Card>
        );
      })}

      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.lg }}>
        <Button
          title={t('nutrition.addMeal')}
          onPress={() => openAdd('breakfast')}
          style={{ flex: 1 }}
        />
        {yesterdayMeals.length > 0 ? (
          <Button
            title={t('nutrition.copyYesterday')}
            variant="secondary"
            onPress={copyYesterday}
            style={{ flex: 1 }}
          />
        ) : null}
      </View>

      <AddMealSheet
        key={sheetSeq}
        visible={sheetOpen}
        initialType={initialType}
        initialFood={initialFood}
        onClose={() => setSheetOpen(false)}
      />

      <BarcodeScannerModal
        visible={scannerOpen}
        busy={lookupBusy}
        onClose={() => setScannerOpen(false)}
        onScan={handleBarcode}
      />
    </Screen>
  );
}

function AddMealSheet({
  visible,
  onClose,
  initialType,
  initialFood,
}: {
  visible: boolean;
  onClose: () => void;
  initialType: MealType;
  initialFood: FoodItem | null;
}) {
  const { addMeal } = useApp();
  const { language, t } = useI18n();
  const [type, setType] = useState<MealType>(initialType);
  const [mode, setMode] = useState<'quick' | 'manual'>('quick');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<FoodItem | null>(initialFood);
  const [grams, setGrams] = useState(initialFood?.defaultGrams ?? 100);

  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');

  const [favorites, setFavorites] = useState<FoodItem[]>([]);
  const [recent, setRecent] = useState<FoodItem[]>([]);
  const [saved, setSaved] = useState<SavedMeal[]>([]);
  const [onlineResults, setOnlineResults] = useState<FoodItem[]>([]);
  const [onlineBusy, setOnlineBusy] = useState(false);
  const [onlineSearched, setOnlineSearched] = useState(false);

  useEffect(() => {
    void getFavoriteFoods().then(setFavorites);
    void getRecentFoods().then(setRecent);
    void getSavedMeals().then(setSaved);
  }, []);

  const pick = (f: FoodItem) => {
    setSelected(f);
    setGrams(f.defaultGrams);
  };

  const runOnlineSearch = async () => {
    setOnlineBusy(true);
    setOnlineSearched(true);
    try {
      setOnlineResults(await searchFoodsByName(query));
    } finally {
      setOnlineBusy(false);
    }
  };

  const onToggleFavorite = async (item: FoodItem) => {
    await toggleFavoriteFood(item);
    setFavorites(await getFavoriteFoods());
  };

  const isFavorite = favorites.some((f) => f.id === selected?.id);

  const addSaved = (meal: SavedMeal) => {
    addMeal({
      mealType: type,
      name: meal.name,
      kcal: meal.kcal,
      protein: meal.protein,
      fat: meal.fat,
      carbs: meal.carbs,
    });
    onClose();
  };

  const filtered = [
    ...FOODS.filter((f) =>
      localizedFood(f, language).name.toLowerCase().includes(query.toLowerCase()),
    ),
    ...searchNationalTables(query),
  ];
  const factor = grams / 100;
  const preview = selected
    ? {
        kcal: Math.round(selected.kcal100 * factor),
        protein: Math.round(selected.protein100 * factor),
        fat: Math.round(selected.fat100 * factor),
        carbs: Math.round(selected.carbs100 * factor),
      }
    : null;

  const num = (s: string) => {
    const n = parseFloat(s.replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  };

  const addQuick = () => {
    if (!selected || !preview) return;
    void pushRecentFood(selected);
    addMeal({
      mealType: type,
      name: `${localizedFood(selected, language).name} (${grams} ${t('common.grams')})`,
      ...preview,
    });
    onClose();
  };

  const addManual = () => {
    if (!name.trim()) return;
    addMeal({
      mealType: type,
      name: name.trim(),
      kcal: num(kcal),
      protein: num(protein),
      fat: num(fat),
      carbs: num(carbs),
    });
    onClose();
  };

  const saveManual = async () => {
    if (!name.trim()) return;
    setSaved(
      await saveMeal({
        name: name.trim(),
        kcal: num(kcal),
        protein: num(protein),
        fat: num(fat),
        carbs: num(carbs),
      }),
    );
    Alert.alert(t('nutrition.mealSaved'), name.trim());
  };

  return (
    <Sheet visible={visible} onClose={onClose} title={t('nutrition.addSheetTitle')}>
      <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.md, flexWrap: 'wrap' }}>
        {MEAL_META.map((m) => (
          <Chip
            key={m.key}
            label={t(m.labelKey)}
            active={type === m.key}
            onPress={() => setType(m.key)}
            tone="lime"
          />
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 6, marginBottom: space.md }}>
        <Chip label={t('nutrition.quickPick')} active={mode === 'quick'} onPress={() => setMode('quick')} />
        <Chip label={t('nutrition.manual')} active={mode === 'manual'} onPress={() => setMode('manual')} />
      </View>

      {mode === 'quick' ? (
        selected && preview ? (
          <View>
            <Pressable
              onPress={() => setSelected(null)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: space.md }}
            >
              <Text style={{ color: colors.lime, fontSize: 12, fontWeight: '600' }}>
                {t('nutrition.backToList')}
              </Text>
            </Pressable>
            <Card style={{ borderColor: colors.border, padding: space.md }}>
              {selected.imageUrl ? (
                <Image
                  source={{ uri: selected.imageUrl }}
                  style={{
                    width: '100%',
                    height: 120,
                    borderRadius: radius.md,
                    marginBottom: space.md,
                    backgroundColor: colors.cardAlt,
                  }}
                  resizeMode="contain"
                />
              ) : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700', flex: 1 }}>
                  {localizedFood(selected, language).name}
                </Text>
                <Pressable
                  onPress={() => void onToggleFavorite(selected)}
                  hitSlop={8}
                  accessibilityLabel={t('nutrition.favorites')}
                >
                  <Icon name="star" size={20} color={isFavorite ? colors.lime : colors.dim} />
                </Pressable>
              </View>
              <Text style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                {t('nutrition.per100', {
                  kcal: selected.kcal100,
                  p: selected.protein100,
                  f: selected.fat100,
                  c: selected.carbs100,
                })}
              </Text>
              {selected.source ? (
                <Text style={{ color: colors.dim, fontSize: 10, marginTop: 2 }}>
                  {t('nutrition.sourceFrom', { source: sourceLabel(selected.source) })}
                </Text>
              ) : null}
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.md }}>
                <Text style={{ color: colors.muted, fontSize: 13 }}>{t('nutrition.portion')}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Stepper value={grams} onChange={setGrams} step={10} min={10} max={1000} />
                  <Text style={{ color: colors.dim, fontSize: 12 }}>{t('common.grams')}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.md }}>
                <MacroPill label={t('macro.kcal')} value={preview.kcal} color={colors.orange} />
                <MacroPill label={t('macro.protein')} value={preview.protein} color={colors.lime} />
                <MacroPill label={t('macro.fat')} value={preview.fat} color={colors.orange} />
                <MacroPill label={t('macro.carbs')} value={preview.carbs} color={colors.blue} />
              </View>
              <Button
                title={t('nutrition.addToDiary')}
                onPress={addQuick}
                full
                style={{ marginTop: space.md }}
              />
            </Card>
          </View>
        ) : (
          <View>
            <Field
              placeholder={t('nutrition.searchProduct')}
              value={query}
              onChangeText={(v) => {
                setQuery(v);
                setOnlineResults([]);
                setOnlineSearched(false);
              }}
            />

            {query === '' && saved.length > 0 ? (
              <View style={{ marginBottom: space.sm }}>
                <Text style={styles.miniLabel}>{t('nutrition.myMeals')}</Text>
                {saved.map((m) => (
                  <View key={m.id} style={styles.foodRow}>
                    <Pressable style={{ flex: 1 }} onPress={() => addSaved(m)}>
                      <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                        {m.name}
                      </Text>
                      <Text style={{ color: colors.dim, fontSize: 11 }}>
                        {Math.round(m.kcal)} {t('common.kcal')} ·{' '}
                        {t('nutrition.macrosShort', {
                          p: Math.round(m.protein),
                          f: Math.round(m.fat),
                          c: Math.round(m.carbs),
                        })}
                      </Text>
                    </Pressable>
                    <Pressable
                      onPress={() => void removeSavedMeal(m.id).then(setSaved)}
                      hitSlop={8}
                    >
                      <Icon name="trash" size={14} color={colors.dim} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            {query === '' && favorites.length > 0 ? (
              <View style={{ marginBottom: space.sm }}>
                <Text style={styles.miniLabel}>{t('nutrition.favorites')}</Text>
                <View style={styles.chipWrap}>
                  {favorites.slice(0, 8).map((f) => (
                    <Chip key={f.id} label={localizedFood(f, language).name} onPress={() => pick(f)} />
                  ))}
                </View>
              </View>
            ) : null}

            {query === '' && recent.length > 0 ? (
              <View style={{ marginBottom: space.sm }}>
                <Text style={styles.miniLabel}>{t('nutrition.recent')}</Text>
                <View style={styles.chipWrap}>
                  {recent.slice(0, 8).map((f) => (
                    <Chip key={f.id} label={localizedFood(f, language).name} onPress={() => pick(f)} />
                  ))}
                </View>
              </View>
            ) : null}

            {filtered.map((f) => (
              <FoodRow key={f.id} food={f} onPress={() => pick(f)} />
            ))}

            {filtered.length === 0 ? (
              query.trim().length >= 2 ? (
                <View>
                  <Button
                    title={t('nutrition.searchOnline')}
                    size="sm"
                    variant="secondary"
                    onPress={() => void runOnlineSearch()}
                  />
                  {onlineBusy ? (
                    <ActivityIndicator color={colors.lime} style={{ marginTop: space.md }} />
                  ) : null}
                  {onlineResults.map((f) => (
                    <FoodRow key={f.id} food={f} onPress={() => pick(f)} />
                  ))}
                  {onlineSearched && !onlineBusy && onlineResults.length === 0 ? (
                    <Text style={{ color: colors.dim, textAlign: 'center', padding: 16 }}>
                      {t('common.notFound')}
                    </Text>
                  ) : null}
                </View>
              ) : (
                <Text style={{ color: colors.dim, textAlign: 'center', padding: 16 }}>
                  {t('common.notFound')}
                </Text>
              )
            ) : null}
          </View>
        )
      ) : (
        <View>
          <Field
            label={t('nutrition.dishName')}
            value={name}
            onChangeText={setName}
            placeholder={t('nutrition.dishPlaceholder')}
          />
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <Field label={t('nutrition.caloriesLabel')} value={kcal} onChangeText={setKcal} keyboardType="numeric" placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('nutrition.proteinLabel')} value={protein} onChangeText={setProtein} keyboardType="numeric" placeholder="0" />
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <Field label={t('nutrition.fatLabel')} value={fat} onChangeText={setFat} keyboardType="numeric" placeholder="0" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={t('nutrition.carbsLabel')} value={carbs} onChangeText={setCarbs} keyboardType="numeric" placeholder="0" />
            </View>
          </View>
          <Button title={t('nutrition.addToDiary')} onPress={addManual} disabled={!name.trim()} full />
          <Button
            title={t('nutrition.saveMeal')}
            variant="secondary"
            onPress={() => void saveManual()}
            disabled={!name.trim()}
            full
            style={{ marginTop: space.sm }}
          />
        </View>
      )}
    </Sheet>
  );
}

function FoodRow({ food, onPress }: { food: FoodItem; onPress: () => void }) {
  const { language, t } = useI18n();
  return (
    <Pressable onPress={onPress} style={styles.foodRow}>
      {food.imageUrl ? <Image source={{ uri: food.imageUrl }} style={styles.foodThumb} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
          {localizedFood(food, language).name}
        </Text>
        <Text style={{ color: colors.dim, fontSize: 11 }}>
          {t('nutrition.per100', {
            kcal: food.kcal100,
            p: food.protein100,
            f: food.fat100,
            c: food.carbs100,
          })}
          {food.source ? ` · ${sourceLabel(food.source)}` : ''}
        </Text>
      </View>
      <Icon name="plus" size={16} color={colors.lime} />
    </Pressable>
  );
}

function MacroPill({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <View style={[styles.pill, { borderColor: `${color}55` }]}>
      <Text style={{ color, fontSize: 14, fontWeight: '800' }}>{value}</Text>
      <Text style={{ color: colors.dim, fontSize: 9 }}>{label}</Text>
    </View>
  );
}

function suggestMealType(): MealType {
  const h = new Date().getHours();
  if (h < 11) return 'breakfast';
  if (h < 15) return 'lunch';
  if (h < 18) return 'snack';
  if (h < 22) return 'dinner';
  return 'snack';
}

const styles = StyleSheet.create({
  dot: { width: 8, height: 8, borderRadius: 4 },
  addBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.limeSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: colors.borderSoft,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSoft,
  },
  foodThumb: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.cardAlt,
  },
  miniLabel: {
    color: colors.dim,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  pill: {
    flex: 1,
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
});
