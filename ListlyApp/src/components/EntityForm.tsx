import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { LIST_ICONS } from '../constants/listIcons';
import { FORM_INPUT_HEIGHT } from '../constants/layout';
import { DEBOUNCE_MS, type IconName } from '../constants/types';
import { logError, ERROR_SCOPE } from '../utils/errors';
import { toSingleLine } from '../utils/text';
import type { Translations } from '../i18n/en';
import { useColorSelection } from '../hooks/useColorSelection';
import CharCounter from './CharCounter';
import ColorGrid from './ColorGrid';
import ColorPickerModal from './ColorPickerModal';
import FormField from './FormField';
import IconGrid from './IconGrid';
import EntityTimestamps from './EntityTimestamps';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, DISABLED_OPACITY, PRESSED_OPACITY, SURFACE_BOTTOM_PADDING, SURFACE_PADDING, fieldBorderColor } from './componentStyles';
import { FONT_WEIGHT, TYPE_SCALE } from '../constants/typography';

type StringTranslationKey = {
  [K in keyof Translations]: Translations[K] extends string ? K : never;
}[keyof Translations];

export interface SecondaryAction {
  key: string;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'warning';
}

interface Props<TError extends StringTranslationKey> {
  initialName: string;
  initialIcon: IconName;
  initialColor: string;
  submitLabel: string;
  nameLabel: string;
  iconLabel: string;
  colorLabel: string;
  maxNameLength: number;
  excludeId?: number;
  validate: (value: string, exists: boolean, maxLength: number) => TError | null;
  duplicateError: TError;
  existsByName: (name: string, excludeId?: number) => Promise<boolean>;
  deleteLabel?: string;
  onDelete?: () => void;
  secondaryActions?: SecondaryAction[];
  kindSlot?: ReactNode;
  fieldSlot?: ReactNode;
  /** Record metadata rendered above the form actions (edit screens only). */
  createdAt?: string;
  updatedAt?: string | null;
  onSubmit: (data: { name: string; icon: IconName; color: string }) => Promise<void>;
}

export default function EntityForm<TError extends StringTranslationKey>({
  initialName,
  initialIcon,
  initialColor,
  submitLabel,
  nameLabel,
  iconLabel,
  colorLabel,
  maxNameLength,
  excludeId,
  validate,
  duplicateError,
  existsByName,
  deleteLabel,
  onDelete,
  secondaryActions,
  kindSlot,
  fieldSlot,
  createdAt,
  updatedAt,
  onSubmit,
}: Props<TError>) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const labels = useLabels();

  const [name, setName] = useState(() => toSingleLine(initialName));
  const [icon, setIcon] = useState<IconName>(initialIcon);
  const [pickerVisible, setPickerVisible] = useState(false);
  const { selectedColor, customColor, handleColorSelect } = useColorSelection(initialColor);
  const iconColor = selectedColor ?? initialColor;
  // The debounced duplicate check is keyed to the name it ran for, so a result
  // for an older value can never be painted against the current one.
  const [duplicateCheck, setDuplicateCheck] = useState<{ name: string; exists: boolean } | null>(null);
  const [touched, setTouched] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const trimmed = name.trim();
  // Required/max validation is derived during render instead of being stored
  // from an effect: otherwise the first keystroke paints the previous value's
  // error (an empty field's "required" hint) for a frame.
  const baseError = validate(trimmed, false, maxNameLength);
  const duplicate = duplicateCheck !== null && duplicateCheck.name === trimmed && duplicateCheck.exists;
  const error = baseError ?? (duplicate ? duplicateError : null);

  useEffect(() => {
    if (trimmed.length === 0 || trimmed.length > maxNameLength) return;
    let active = true;
    const handle = setTimeout(() => {
      void existsByName(trimmed, excludeId).then(exists => {
        if (!active) return;
        setDuplicateCheck({ name: trimmed, exists });
      });
    }, DEBOUNCE_MS);
    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [trimmed, excludeId, existsByName, maxNameLength]);

  const canSubmit = error === null && trimmed.length > 0 && !submitting;
  // A freshly opened form must never greet the user in red: the border and the
  // hint only appear once the field has been changed or blurred.
  const showError = touched && error !== null;

  const submit = async () => {
    if (submitting) return;
    if (error !== null || trimmed.length === 0) return;
    setSubmitting(true);
    try {
      const exists = await existsByName(trimmed, excludeId);
      if (exists) {
        setDuplicateCheck({ name: trimmed, exists: true });
        setTouched(true);
        return;
      }
      await onSubmit({ name: trimmed, icon: icon ?? initialIcon, color: selectedColor ?? initialColor });
    } catch (failure) {
      logError(ERROR_SCOPE.saveEntity, failure);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    // Single-line: a fixed height stops pasted multi-line text from growing it.
    height: FORM_INPUT_HEIGHT,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: c.surface,
    borderColor: c.border,
    color: c.text,
    fontSize: fs(TYPE_SCALE.control),
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <FormField
        label={nameLabel}
        right={<CharCounter current={name.length} max={maxNameLength} />}
        error={showError && error ? labels[error] : null}
        style={styles.field}
      >
        <TextInput
          value={name}
          onChangeText={text => {
            setTouched(true);
            setName(toSingleLine(text));
          }}
          onBlur={() => setTouched(true)}
          maxLength={maxNameLength}
          placeholder={nameLabel}
          placeholderTextColor={c.textSecondary}
          style={[inputStyle, { borderColor: fieldBorderColor(c, showError) }]}
          accessibilityLabel={nameLabel}
        />
      </FormField>

      {kindSlot ? <View style={styles.field}>{kindSlot}</View> : null}

      <FormField label={iconLabel} style={styles.field}>
        <IconGrid options={LIST_ICONS} selected={icon} color={iconColor} onSelect={setIcon} />
      </FormField>

      <FormField label={colorLabel} style={styles.field}>
        <ColorGrid
          selectedColor={selectedColor}
          customColor={customColor}
          onSelect={handleColorSelect}
          onOpenPicker={() => setPickerVisible(true)}
        />
      </FormField>
      <ColorPickerModal
        visible={pickerVisible}
        selectedColor={selectedColor}
        onSelect={handleColorSelect}
        onClose={() => setPickerVisible(false)}
      />

      {fieldSlot ? <View style={styles.field}>{fieldSlot}</View> : null}

      {createdAt ? (
        <View style={styles.metadata}>
          <EntityTimestamps createdAt={createdAt} updatedAt={updatedAt} />
        </View>
      ) : null}

      {deleteLabel && onDelete ? (
        <Pressable
          onPress={onDelete}
          style={({ pressed }) => [
            styles.deleteButton,
            { borderColor: c.red },
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={deleteLabel}
        >
          <Text style={[styles.deleteButtonText, { color: c.red, fontSize: fs(TYPE_SCALE.control) }]}>
            {deleteLabel}
          </Text>
        </Pressable>
      ) : null}

      {secondaryActions?.map(action => {
        const toneColor = action.tone === 'warning' ? c.warning : c.primary;
        return (
          <Pressable
            key={action.key}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.secondaryButton,
              { borderColor: toneColor, marginTop: deleteLabel && onDelete ? 12 : 28 },
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <Text style={[styles.secondaryButtonText, { color: toneColor, fontSize: fs(TYPE_SCALE.control) }]}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}

      <Pressable
        style={({ pressed }) => [
          styles.createButton,
          { backgroundColor: c.primary },
          (!canSubmit || pressed) && styles.pressed,
          !canSubmit && styles.disabled,
        ]}
        disabled={!canSubmit}
        onPress={() => void submit()}
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        accessibilityState={{ disabled: !canSubmit }}
      >
        <Text style={[styles.createButtonText, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
          {submitLabel}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    padding: SURFACE_PADDING,
    paddingBottom: SURFACE_BOTTOM_PADDING,
  },
  field: {
    marginTop: 16,
  },
  metadata: {
    marginTop: 20,
  },
  createButton: {
    marginTop: 16,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
  deleteButton: {
    marginTop: 28,
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
  deleteButtonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  secondaryButton: {
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  createButtonText: {
    fontWeight: FONT_WEIGHT.semibold,
  },
  pressed: {
    opacity: PRESSED_OPACITY,
  },
  disabled: {
    opacity: DISABLED_OPACITY,
  },
});
