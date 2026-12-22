import { useCallback, useState } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { LIST_KINDS, type AmountFormat, type IconName, type ListKind, type NavigationProp, type RootStackParamList } from '../constants/types';
import type { CurrencyId } from '../constants/currencies';
import type { ListWithCounts } from '../database/types';
import { listRepo } from '../database';
import { listKindOverrides } from '../utils/listKind';
import { logError, ERROR_SCOPE } from '../utils/errors';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import ListForm from '../components/ListForm';
import ListKindFields from '../components/ListKindFields';

function EditListForm({ list, listId }: { list: ListWithCounts; listId: number }) {
  const navigation = useNavigation<NavigationProp<'EditList'>>();
  const { refresh } = useApp();
  const labels = useLabels();
  const [kind, setKind] = useState<ListKind>(list.kind ?? LIST_KINDS.standard);
  const [currency, setCurrency] = useState<CurrencyId | null>(list.currency ?? null);
  const [amountFormat, setAmountFormat] = useState<AmountFormat | null>(list.amount_format ?? null);

  const update = useCallback(
    async ({ name, icon, color }: { name: string; icon: IconName; color: string }) => {
      try {
        await listRepo.update(listId, {
          name,
          icon,
          color,
          ...listKindOverrides(kind, currency, amountFormat),
        });
        await refresh();
        navigation.goBack();
      } catch (error) {
        logError(ERROR_SCOPE.saveEntity, error);
      }
    },
    [listId, kind, currency, amountFormat, refresh, navigation],
  );

  return (
    <ScreenShell>
      <ListForm
        initialName={list.name}
        initialIcon={list.icon as IconName}
        initialColor={list.color}
        submitLabel={labels.list_save}
        excludeId={list.id}
        createdAt={list.created_at}
        updatedAt={list.updated_at}
        kindSlot={(
          <ListKindFields
            kind={kind}
            onChangeKind={setKind}
            currency={currency}
            amountFormat={amountFormat}
            onChangeCurrency={setCurrency}
            onChangeAmountFormat={setAmountFormat}
          />
        )}
        onSubmit={update}
      />
    </ScreenShell>
  );
}

export default function EditListScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'EditList'>>();
  const { lists } = useApp();
  const { listId } = route.params;
  const list = lists.find(l => l.id === listId);

  if (!list) {
    return <NotFoundScreen />;
  }

  return <EditListForm key={list.id} list={list} listId={listId} />;
}
