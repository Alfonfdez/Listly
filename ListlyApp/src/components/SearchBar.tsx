import { View, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useConfig } from '../context/ConfigContext';
import { useFontSize } from '../hooks/useFontSize';
import { useSearchClear } from '../hooks/useSearchClear';
import SearchClearButton from './SearchClearButton';
import { BUTTON_BORDER_RADIUS } from './componentStyles';
import { TYPE_SCALE } from '../constants/typography';
import { ICONS, ICON_SIZES } from '../constants/icons';
import { SPACING } from '../constants/layout';

interface Props {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  autoFocus?: boolean;
}

export default function SearchBar({ placeholder, value, onChangeText, autoFocus = false }: Props) {
  const { activeColors: c } = useConfig();
  const fs = useFontSize();
  const { inputRef, handleClear } = useSearchClear(onChangeText);

  return (
    <View style={[styles.container, { backgroundColor: c.surface, borderColor: c.border }]}>
      <Ionicons name={ICONS.search} size={ICON_SIZES.md} color={c.textSecondary} style={styles.icon} />
      <TextInput
        ref={inputRef}
        style={[styles.input, { color: c.text, fontSize: fs(TYPE_SCALE.control) }]}
        placeholder={placeholder}
        placeholderTextColor={c.textSecondary}
        value={value}
        onChangeText={onChangeText}
        autoFocus={autoFocus}
      />
      {value.length > 0 ? (
        <SearchClearButton
          onClear={handleClear}
          style={styles.clearButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: BUTTON_BORDER_RADIUS,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.lg,
  },
  icon: {
    marginRight: SPACING.sm,
  },
  input: {
    flex: 1,
    paddingVertical: SPACING.smMid,
  },
  clearButton: {
    marginLeft: SPACING.sm,
  },
});
