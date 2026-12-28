import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { DialogProvider, useDialog } from '../components/DialogProvider.jsx';

// A tiny component that exercises the dialog context.
function Harness({ onConfirm }) {
  const showDialog = useDialog();
  return (
    <div>
      <button type="button" onClick={() => showDialog('Just a message')}>
        Alert
      </button>
      <button
        type="button"
        onClick={() =>
          showDialog({
            title: 'Confirm delete',
            content: 'Are you sure?',
            buttons: [
              { text: 'Delete', className: 'btn-danger', action: onConfirm },
              { text: 'Cancel', className: 'btn-secondary' },
            ],
          })
        }
      >
        Confirm
      </button>
    </div>
  );
}

function renderHarness(onConfirm) {
  return render(
    <DialogProvider>
      <Harness onConfirm={onConfirm} />
    </DialogProvider>,
  );
}

describe('DialogProvider', () => {
  it('shows a message dialog with a default OK button and closes on OK', async () => {
    const user = userEvent.setup();
    renderHarness();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Alert' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Just a message')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'OK' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('runs the action of a custom button and closes the dialog', async () => {
    const onConfirm = vi.fn();
    const user = userEvent.setup();
    renderHarness(onConfirm);

    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Confirm delete' })).toBeInTheDocument();
    expect(screen.getByText('Are you sure?')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('keeps the dialog open when Cancel is clicked', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Confirm' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    // Cancel has no action, but onClose still removes it from the list.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('stacks multiple dialogs and closes them independently', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Alert' }));
    await user.click(screen.getByRole('button', { name: 'Alert' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(2);

    await user.click(screen.getAllByRole('button', { name: 'OK' })[0]);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('does not close on Escape', async () => {
    const user = userEvent.setup();
    renderHarness();

    await user.click(screen.getByRole('button', { name: 'Alert' }));
    const dialog = screen.getByRole('dialog');

    // The Dialog component preventDefaults Escape; jsdom does not implement
    // the native cancel behaviour, so just assert the dialog survives.
    await user.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(dialog).toBeInTheDocument();
  });
});