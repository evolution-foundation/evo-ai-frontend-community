import { Link, useLocation } from 'react-router-dom';
import {
  Contact,
  LayoutGrid,
  MessageSquare,
  PieChart,
  SquareKanban,
} from 'lucide-react';
import { useUnansweredConversationsStore } from '@/store/unansweredConversationsStore';
import type { MenuItem as MenuItemType } from '../config/menuItems';
import { cn } from '@/utils/cn';

interface MobileBottomNavProps {
  menuItems: MenuItemType[];
  onOpenMenu: () => void;
  hidden?: boolean;
}

const PRIMARY_MOBILE_SLOTS = [
  { href: '/dashboard', label: 'Início', icon: PieChart },
  { href: '/conversations', label: 'Chat', icon: MessageSquare },
  { href: '/pipelines', label: 'Funil', icon: SquareKanban },
  { href: '/contacts', label: 'Contatos', icon: Contact },
] as const;

export default function MobileBottomNav({
  menuItems,
  onOpenMenu,
  hidden = false,
}: MobileBottomNavProps) {
  const { pathname } = useLocation();
  const totalUnanswered = useUnansweredConversationsStore((state) => state.totalUnanswered);

  if (hidden) return null;

  const allowedHrefs = new Set(menuItems.map((item) => item.href));
  const visibleTabs = PRIMARY_MOBILE_SLOTS.filter((slot) => allowedHrefs.has(slot.href));

  return (
    <nav
      aria-label="Navegação mobile"
      className="md:hidden flex-shrink-0 evo-shell-panel border-t px-2 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center justify-around evo-morph z-20"
    >
      {visibleTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
        const showBadge = tab.href === '/conversations' && totalUnanswered > 0;

        return (
          <Link
            key={tab.href}
            to={tab.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 px-2 rounded-xl evo-btn-tactile',
              isActive
                ? 'text-primary font-semibold'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {isActive && (
              <span
                aria-hidden="true"
                className="absolute top-0 left-3 right-3 h-[2.5px] rounded-full bg-primary"
              />
            )}
            <span className="relative">
              <Icon className="h-[19px] w-[19px]" />
              {showBadge && (
                <span
                  aria-label={`${totalUnanswered} conversas sem resposta`}
                  className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-semibold leading-none inline-flex items-center justify-center t-badge-pop tabular-nums-ui"
                  style={{
                    backgroundColor: 'var(--brand-accent, var(--primary))',
                    color: 'var(--brand-accent-foreground, var(--primary-foreground))',
                  }}
                >
                  {totalUnanswered < 100 ? totalUnanswered : '99+'}
                </span>
              )}
            </span>
            <span className="text-[10px] leading-tight">{tab.label}</span>
          </Link>
        );
      })}

      <button
        type="button"
        onClick={onOpenMenu}
        className="flex flex-col items-center justify-center gap-1 min-w-[56px] py-1 px-2 rounded-xl text-muted-foreground hover:text-foreground cursor-pointer evo-btn-tactile"
      >
        <LayoutGrid className="h-[19px] w-[19px]" />
        <span className="text-[10px] leading-tight">Menu</span>
      </button>
    </nav>
  );
}
