import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useLabels } from '../hooks/useLabels';
import { useEntityForm, type EntityFormData, type StringTranslationKey } from '../hooks/useEntityForm';
import { LIST_ICONS } from '../constants/listIcons';
import { FORM_INPUT_HEIGHT } from '../constants/layout';
import type { IconName } from '../constants/types';
import CharCounter from './CharCounter';
import ColorGrid from './ColorGrid';
import ColorPickerModal from './ColorPickerModal';
import FormField from './FormField';
import IconGrid from './IconGrid';
import EntityTimestamps from './EntityTimestamps';
import { BUTTON_BORDER_RADIUS, BUTTON_PADDING_VERTICAL, DISABLED_STYLE, FIELD_BOX, PRESSED_STYLE, SURFACE_BOTTOM_PADDING, SURFACE_PADDING, fieldBorderColor } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { textWeightStyles } from './textStyles';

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
  onSubmit: (data: EntityFormData) => Promise<void>;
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

  const form = useEntityForm({
    initialName,
    initialIcon,
    initialColor,
    maxNameLength,
    excludeId,
    validate,
    duplicateError,
    existsByName,
    onSubmit,
  });

  const inputStyle = {
    // Single-line: a fixed height stops pasted multi-line text from growing it.
    height: FORM_INPUT_HEIGHT,
    ...FIELD_BOX,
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
        right={<CharCounter current={form.name.length} max={maxNameLength} />}
        error={form.showError && form.error ? labels[form.error] : null}
        style={styles.field}
      >
        <TextInput
          value={form.name}
          onChangeText={form.handleNameChange}
          onBlur={form.handleNameBlur}
          maxLength={maxNameLength}
          placeholder={nameLabel}
          placeholderTextColor={c.textSecondary}
          style={[inputStyle, { borderColor: fieldBorderColor(c, form.showError) }]}
          accessibilityLabel={nameLabel}
        />
      </FormField>

      {kindSlot ? <View style={styles.field}>{kindSlot}</View> : null}

      <FormField label={iconLabel} style={styles.field}>
        <IconGrid
          options={LIST_ICONS}
          selected={form.icon}
          color={form.iconColor}
          onSelect={form.handleIconSelect}
        />
      </FormField>

      <FormField label={colorLabel} style={styles.field}>
        <ColorGrid
          selectedColor={form.selectedColor}
          customColor={form.customColor}
          onSelect={form.handleColorSelect}
          onOpenPicker={form.openPicker}
        />
      </FormField>
      <ColorPickerModal
        visible={form.pickerVisible}
        selectedColor={form.selectedColor}
        onSelect={form.handleColorSelect}
        onClose={form.closePicker}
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
            pressed && PRESSED_STYLE,
          ]}
          accessibilityRole="button"
          accessibilityLabel={deleteLabel}
        >
          <Text style={[textWeightStyles.semibold, { color: c.red, fontSize: fs(TYPE_SCALE.control) }]}>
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
              pressed && PRESSED_STYLE,
            ]}
            accessibilityRole="button"
            accessibilityLabel={action.label}
          >
            <Text style={[textWeightStyles.semibold, { color: toneColor, fontSize: fs(TYPE_SCALE.control) }]}>
              {action.label}
            </Text>
          </Pressable>
        );
      })}

      <Pressable
        style={({ pressed }) => [
          styles.createButton,
          { backgroundColor: c.primary },
          (!form.canSubmit || pressed) && PRESSED_STYLE,
          !form.canSubmit && DISABLED_STYLE,
        ]}
        disabled={!form.canSubmit}
        onPress={() => void form.submit()}
        accessibilityRole="button"
        accessibilityLabel={submitLabel}
        accessibilityState={{ disabled: !form.canSubmit }}
      >
        <Text style={[textWeightStyles.semibold, { color: c.background, fontSize: fs(TYPE_SCALE.control) }]}>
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
  secondaryButton: {
    borderRadius: BUTTON_BORDER_RADIUS,
    borderWidth: 1,
    paddingVertical: BUTTON_PADDING_VERTICAL,
    alignItems: 'center',
  },
});
