import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Contact, MessageSquare, PieChart, SquareKanban } from 'lucide-react';
import MobileBottomNav from './MobileBottomNav';
import type { MenuItem } from '../config/menuItems';

vi.mock('@/store/unansweredConversationsStore', () => ({
  useUnansweredConversationsStore: (selector: (s: { totalUnanswered: number }) => unknown) =>
    selector({ totalUnanswered: 3 }),
}));

const sampleItems: MenuItem[] = [
  { name: 'Dashboard', href: '/dashboard', icon: PieChart },
  { name: 'Conversas', href: '/conversations', icon: MessageSquare },
  { name: 'Pipelines', href: '/pipelines', icon: SquareKanban },
  { name: 'Contatos', href: '/contacts', icon: Contact },
];

describe('MobileBottomNav', () => {
  it('renders allowed primary mobile tabs with active state, badge, and Menu button', () => {
    const onOpenMenu = vi.fn();
    render(
      <MemoryRouter initialEntries={['/conversations']}>
        <MobileBottomNav menuItems={sampleItems} onOpenMenu={onOpenMenu} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Início')).toBeInTheDocument();
    expect(screen.getByText('Chat').closest('a')).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Funil')).toBeInTheDocument();
    expect(screen.getByText('Contatos')).toBeInTheDocument();
    expect(screen.getByLabelText('3 conversas sem resposta')).toHaveTextContent('3');

    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    expect(onOpenMenu).toHaveBeenCalledTimes(1);
  });

  it('hides when virtual keyboard is open', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/conversations']}>
        <MobileBottomNav menuItems={sampleItems} onOpenMenu={vi.fn()} hidden />
      </MemoryRouter>,
    );
    expect(container.firstChild).toBeNull();
  });
});
