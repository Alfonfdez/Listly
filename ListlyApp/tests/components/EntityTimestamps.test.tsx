import { beforeEach, describe, expect, it } from 'vitest';
import { render } from '@testing-library/react-native';
import EntityTimestamps from '../../src/components/EntityTimestamps';
import { resetStub } from '../helpers/configStub';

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
});
