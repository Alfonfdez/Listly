import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import { useEntityForm, type EntityFormData, type StringTranslationKey } from '../hooks/useEntityForm';
import { LIST_ICONS } from '../constants/listIcons';
import type { IconName } from '../constants/types';
import ColorGrid from './ColorGrid';
import ColorPickerModal from './ColorPickerModal';
import EntityFormActions, { type SecondaryAction } from './EntityFormActions';
import EntityNameField from './EntityNameField';
import FormField from './FormField';
import IconGrid from './IconGrid';
import EntityTimestamps from './EntityTimestamps';
import { SURFACE_BOTTOM_PADDING, SURFACE_PADDING } from './componentStyles';

export type { SecondaryAction } from './EntityFormActions';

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

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <EntityNameField
        label={nameLabel}
        value={form.name}
        maxLength={maxNameLength}
        error={form.showError && form.error ? labels[form.error] : null}
        invalid={form.showError}
        onChangeText={form.handleNameChange}
        onBlur={form.handleNameBlur}
      />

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

      <EntityFormActions
        submitLabel={submitLabel}
        canSubmit={form.canSubmit}
        onSubmit={form.submit}
        deleteLabel={deleteLabel}
        onDelete={onDelete}
        secondaryActions={secondaryActions}
      />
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
});
