import { StyleSheet, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../../context/ConfigContext';
import { useLabels } from '../../hooks/useLabels';
import { useFontSize } from '../../hooks/useFontSize';
import { useSearchClear } from '../../hooks/useSearchClear';
import SearchClearButton from '../SearchClearButton';
import { BUTTON_BORDER_RADIUS } from '../componentStyles';
import { ICONS, ICON_SIZES } from '../../constants/icons';
import { TYPE_SCALE } from '../../constants/typography';
import { SPACING } from '../../constants/layout';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
}

/** Search box shown at the top of the shared option picker when searchable. */
export default function OptionPickerSearchField({ value, onChangeText }: Props) {
  const { activeColors: c } = useConfig();
  const labels = useLabels();
  const fs = useFontSize();
  const { inputRef, handleClear } = useSearchClear(onChangeText);

  return (
    <View style={[styles.search, { borderColor: c.border, backgroundColor: c.surface }]}>
      <Ionicons name={ICONS.searchFilled} size={ICON_SIZES.xs} color={c.textSecondary} />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={labels.common_search}
        placeholderTextColor={c.textSecondary}
        style={[styles.searchInput, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
        accessibilityLabel={labels.common_search}
        autoCorrect={false}
      />
      {value.length > 0 ? (
        <SearchClearButton onClear={handleClear} size={ICON_SIZES.sm} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.smMid,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    padding: 0,
  },
});
