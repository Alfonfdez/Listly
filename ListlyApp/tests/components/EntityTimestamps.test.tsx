import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import EntityTimestamps from '../../src/components/EntityTimestamps';
import { resetStub, setConfig } from '../helpers/configStub';

const CREATED = '2026-12-05 10:37:00';

describe('EntityTimestamps', () => {
  beforeEach(() => resetStub());

  it('shows the creation timestamp and hides Updated when it matches', async () => {
    const view = await render(<EntityTimestamps createdAt={CREATED} updatedAt={CREATED} />);

    expect(view.getByText('Created: 10:37 - 5 dec 2026')).toBeTruthy();
    expect(view.queryByTestId('entity-updated')).toBeNull();
  });

  it('shows Updated once the record was edited', async () => {
    const view = await render(
      <EntityTimestamps createdAt={CREATED} updatedAt="2026-12-06 08:05:00" />,
    );

    expect(view.getByText('Updated: 08:05 - 6 dec 2026')).toBeTruthy();
  });

  it('renders nothing for an unparseable creation timestamp', async () => {
    const view = await render(<EntityTimestamps createdAt="x" />);
    expect(view.queryByTestId('entity-timestamps')).toBeNull();
  });

  it('composes the label from the active language pack', async () => {
    setConfig({ language: 'es' });

    const view = await render(<EntityTimestamps createdAt={CREATED} />);

    expect(view.getByText('Creado: 10:37 - 5 dic 2026')).toBeTruthy();
  });

  it('keeps German month nouns capitalised', async () => {
    setConfig({ language: 'de' });

    const view = await render(<EntityTimestamps createdAt={CREATED} />);

    expect(view.getByText('Erstellt: 10:37 - 5 Dez 2026')).toBeTruthy();
  });
});
