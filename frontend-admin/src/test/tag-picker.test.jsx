import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import TagPicker from '../components/TagPicker.jsx';

// TagPicker is controlled: wrap it with state so we can observe onChange.
function Picker({ allTags = [], initialSelected = [] }) {
  const [selected, setSelected] = useState(initialSelected);
  return <TagPicker allTags={allTags} selected={selected} onChange={setSelected} />;
}

// The dropdown menu is always in the DOM (hidden with CSS), so query the
// selected-tag badges by class instead of by text.
function selectedBadges() {
  return Array.from(document.querySelectorAll('.tag-badge')).map((badge) =>
    badge.textContent.replace('\u00d7', '').trim(),
  );
}

describe('TagPicker', () => {
  it('shows selected tags as removable badges', async () => {
    const user = userEvent.setup();
    render(<Picker allTags={['alpha', 'beta']} initialSelected={['alpha']} />);

    expect(selectedBadges()).toEqual(['alpha']);

    // The × link on the badge removes the tag.
    await user.click(screen.getByTitle('Remove tag'));
    expect(selectedBadges()).toEqual([]);
  });

  it('toggles existing tags from the dropdown', async () => {
    const user = userEvent.setup();
    render(<Picker allTags={['alpha', 'beta']} />);

    const toggle = screen.getByRole('button', { name: /Choose from existing tags/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Selecting a tag from the menu adds it...
    await user.click(screen.getByRole('link', { name: 'alpha' }));
    expect(selectedBadges()).toEqual(['alpha']);

    // ...and selecting it again removes it.
    await user.click(screen.getByRole('link', { name: 'alpha' }));
    expect(selectedBadges()).toEqual([]);
  });

  it('adds a new tag with the Add button and with Enter', async () => {
    const user = userEvent.setup();
    render(<Picker allTags={[]} />);

    const input = screen.getByPlaceholderText('Add a new tag...');

    await user.type(input, 'gamma');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(selectedBadges()).toEqual(['gamma']);

    // Enter in the input also adds, without submitting any surrounding form.
    await user.type(input, 'delta');
    await user.keyboard('{Enter}');
    expect(selectedBadges()).toEqual(['gamma', 'delta']);

    // Adding a duplicate is a no-op.
    await user.type(input, 'gamma');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(selectedBadges()).toEqual(['gamma', 'delta']);
  });

  it('explains when there are no existing tags', async () => {
    const user = userEvent.setup();
    render(<Picker allTags={[]} />);

    await user.click(screen.getByRole('button', { name: /Choose from existing tags/i }));
    expect(screen.getByText(/No tags yet/)).toBeInTheDocument();
  });
});