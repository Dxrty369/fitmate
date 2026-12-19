import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useI18n } from '../i18n/I18nContext';
import { colors, radius, space } from '../theme';
import { Button } from './Button';
import { Icon } from './Icon';

export function BarcodeScannerModal({
  visible,
  busy,
  onClose,
  onScan,
}: {
  visible: boolean;
  busy?: boolean;
  onClose: () => void;
  onScan: (barcode: string) => void | Promise<void>;
}) {
  const [permission, requestPermission] = useCameraPermissions();
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const locked = useRef(false);
  const [torch, setTorch] = useState(false);

  useEffect(() => {
    if (visible) locked.current = false;
  }, [visible]);

  if (!visible) return null;

  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        {!permission ? (
          <View style={styles.center}>
            <ActivityIndicator color={colors.lime} />
          </View>
        ) : !permission.granted ? (
          <View style={styles.center}>
            <Text style={styles.permTitle}>{t('scanner.permissionTitle')}</Text>
            <Text style={styles.permText}>{t('scanner.permissionDesc')}</Text>
            <Button title={t('scanner.allow')} onPress={requestPermission} />
            <Button title={t('common.close')} variant="ghost" onPress={onClose} style={{ marginTop: space.sm }} />
          </View>
        ) : (
          <>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={torch}
              barcodeScannerSettings={{
                barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'itf14'],
              }}
              onBarcodeScanned={(result: BarcodeScanningResult) => {
                if (locked.current || busy) return;
                locked.current = true;
                // розблокуємо після завершення пошуку: невдалий скан можна повторити
                // без закриття сканера
                void Promise.resolve(onScan(result.data)).finally(() => {
                  locked.current = false;
                });
              }}
            />
            <View style={styles.overlay} pointerEvents="box-none">
              <View style={[styles.topBar, { paddingTop: insets.top + space.sm }]}>
                <Text style={styles.title}>{t('scanner.title')}</Text>
                <View style={{ flexDirection: 'row', gap: space.sm }}>
                  <Pressable
                    onPress={() => setTorch((v) => !v)}
                    hitSlop={10}
                    accessibilityLabel={t('scanner.torch')}
                    style={[styles.closeBtn, torch && { backgroundColor: colors.lime }]}
                  >
                    <Icon name="flash" size={16} color={torch ? colors.onAccent : colors.text} />
                  </Pressable>
                  <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                    <Icon name="close" size={16} color={colors.text} />
                  </Pressable>
                </View>
              </View>

              <View style={styles.frameWrap} pointerEvents="none">
                <View style={styles.frame}>
                  <View style={[styles.corner, styles.tl]} />
                  <View style={[styles.corner, styles.tr]} />
                  <View style={[styles.corner, styles.bl]} />
                  <View style={[styles.corner, styles.br]} />
                </View>
                <Text style={styles.hint}>{t('scanner.hint')}</Text>
              </View>

              <View style={{ height: insets.bottom + 40 }} />
            </View>

            {busy ? (
              <View style={styles.busyOverlay}>
                <ActivityIndicator color={colors.lime} size="large" />
                <Text style={styles.busyText}>{t('scanner.searching')}</Text>
              </View>
            ) : null}
          </>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  permTitle: { color: colors.text, fontSize: 18, fontWeight: '800', marginBottom: space.sm },
  permText: {
    color: colors.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: space.lg,
    maxWidth: 280,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
    backgroundColor: 'rgba(10,14,19,0.55)',
  },
  title: { color: colors.text, fontSize: 16, fontWeight: '700' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(10,14,19,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frameWrap: { alignItems: 'center', gap: space.lg },
  frame: {
    width: 280,
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  corner: { position: 'absolute', width: 34, height: 34, borderColor: colors.lime },
  tl: { top: -2, left: -2, borderTopWidth: 4, borderLeftWidth: 4, borderTopLeftRadius: radius.lg },
  tr: { top: -2, right: -2, borderTopWidth: 4, borderRightWidth: 4, borderTopRightRadius: radius.lg },
  bl: { bottom: -2, left: -2, borderBottomWidth: 4, borderLeftWidth: 4, borderBottomLeftRadius: radius.lg },
  br: { bottom: -2, right: -2, borderBottomWidth: 4, borderRightWidth: 4, borderBottomRightRadius: radius.lg },
  hint: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: 'rgba(10,14,19,0.65)',
    paddingHorizontal: space.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  busyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(10,14,19,0.82)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.md,
  },
  busyText: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
