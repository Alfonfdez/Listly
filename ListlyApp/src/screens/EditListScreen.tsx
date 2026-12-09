import { useCallback, useState } from 'react';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { useLabels } from '../hooks/useLabels';
import { LIST_KINDS, type AmountFormat, type IconName, type ListKind, type NavigationProp, type RootStackParamList } from '../constants/types';
import type { CurrencyId } from '../constants/currencies';
import { listRepo } from '../database';
import { logError, ERROR_SCOPE } from '../utils/errors';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import ListForm from '../components/ListForm';
import KindSelectRow from '../components/KindSelectRow';
import NumericListFormatFields from '../components/NumericListFormatFields';

export default function EditListScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'EditList'>>();
  const navigation = useNavigation<NavigationProp<'EditList'>>();
  const { listId } = route.params;
  const { lists, refresh } = useApp();
  const labels = useLabels();

  const list = lists.find(l => l.id === listId);
  const [kind, setKind] = useState<ListKind>(list?.kind ?? LIST_KINDS.standard);
  const [currency, setCurrency] = useState<CurrencyId | null>(list?.currency ?? null);
  const [amountFormat, setAmountFormat] = useState<AmountFormat | null>(list?.amount_format ?? null);

  const update = useCallback(
    async ({ name, icon, color }: { name: string; icon: IconName; color: string }) => {
      try {
        await listRepo.update(listId, {
          name,
          icon,
          color,
          kind,
          ...(kind === LIST_KINDS.numeric ? { currency, amount_format: amountFormat } : {}),
        });
        await refresh();
        navigation.goBack();
      } catch (error) {
        logError(ERROR_SCOPE.saveEntity, error);
      }
    },
    [listId, kind, currency, amountFormat, refresh, navigation],
  );

  if (!list) {
    return <NotFoundScreen />;
  }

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
          <>
            <KindSelectRow kind={kind} onChange={setKind} />
            {kind === LIST_KINDS.numeric ? (
              <NumericListFormatFields
                currency={currency}
                amountFormat={amountFormat}
                onChangeCurrency={setCurrency}
                onChangeAmountFormat={setAmountFormat}
              />
            ) : null}
          </>
        )}
        onSubmit={update}
      />
    </ScreenShell>
  );
}
