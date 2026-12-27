import { describe, expect, it } from 'vitest';
import { Empty } from '../src/preset/empty';
import { render, screen } from './helpers/render';

describe('Empty', () => {
  it('renders media, title, description and actions in their slots', () => {
    const { container } = render(
      <Empty
        classNames={{ title: 'custom-title' }}
        description="Create your first project to get started."
        media={<svg aria-label="folder icon" />}
        mediaVariant="icon"
        title="No projects yet"
      >
        <button type="button">Create project</button>
      </Empty>
    );

    const media = container.querySelector('[data-slot="empty-media"]');

    expect(media).toHaveAttribute('data-variant', 'icon');
    expect(media).toHaveClass('bg-muted', 'size-10');
    expect(screen.getByText('No projects yet')).toHaveClass('custom-title');
    expect(screen.getByText('Create your first project to get started.')).toHaveAttribute(
      'data-slot',
      'empty-description'
    );
    expect(screen.getByRole('button', { name: 'Create project' }).parentElement).toHaveAttribute(
      'data-slot',
      'empty-content'
    );
  });

  it('omits the header and content when nothing is given for them', () => {
    const { container } = render(<Empty />);

    expect(container.querySelector('[data-slot="empty-root"]')).toBeInTheDocument();
    expect(container.querySelector('[data-slot="empty-header"]')).not.toBeInTheDocument();
    expect(container.querySelector('[data-slot="empty-content"]')).not.toBeInTheDocument();
  });
});
