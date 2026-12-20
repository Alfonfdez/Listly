import { useListDetailScreen } from '../hooks/useListDetailScreen';
import ScreenShell from '../components/ScreenShell';
import NotFoundScreen from '../components/NotFoundScreen';
import ListDetailBody from '../components/ListDetailBody';
import ListDetailModals from '../components/ListDetailModals';
import LoadingIndicator from '../components/LoadingIndicator';
import ListDetailLockGate from '../components/ListDetailLockGate';

export default function ListDetailScreen() {
  const state = useListDetailScreen();

  if (state.status === 'notFound') {
    return <NotFoundScreen />;
  }

  if (state.status === 'locked') {
    return (
      <ListDetailLockGate
        vaultReady={state.vaultReady}
        wrongPassphrase={state.wrongPassphrase}
        onUnlock={state.unlock}
        onRemoveLock={state.removeLock}
      />
    );
  }

  if (state.status === 'loading') {
    return (
      <ScreenShell>
        <LoadingIndicator />
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <ListDetailBody {...state.bodyProps} />
      <ListDetailModals {...state.modalProps} />
    </ScreenShell>
  );
}
