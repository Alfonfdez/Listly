import { StyleSheet, View } from 'react-native';
import { useLabels } from '../hooks/useLabels';
import ModalShell from './ModalShell';
import ModalFooter from './ModalFooter';
import ModalHeader from './ModalHeader';
import AddChooserOptionRow from './AddChooserOptionRow';
import { MODAL_PADDING } from './componentStyles';
import { SPACING } from '../constants/layout';
import { ICONS } from '../constants/icons';

interface Props {
  visible: boolean;
  onClose: () => void;
  onAddList: () => void;
  onAddCollection: () => void;
}

export default function AddChooserModal({ visible, onClose, onAddList, onAddCollection }: Props) {
  const labels = useLabels();

  return (
    <ModalShell visible={visible} onClose={onClose} padding={MODAL_PADDING.default}>
      <ModalHeader icon={ICONS.add} title={labels.home_add_choice_title} style={styles.header} />
      <View style={styles.stack}>
        <AddChooserOptionRow
          icon={ICONS.collection}
          label={labels.home_add_collection}
          accessibilityLabel={labels.home_add_collection}
          onPress={onAddCollection}
        />
        <AddChooserOptionRow
          icon={ICONS.list}
          label={labels.home_add}
          accessibilityLabel={labels.home_add}
          onPress={onAddList}
        />
      </View>
      <ModalFooter closeLabel={labels.common_close} onClose={onClose} />
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: SPACING.md,
  },
  stack: {
    gap: SPACING.smMid,
  },
});
