'use client';

import type { BudgetTier } from '@/types';
import { BUDGET_TIERS } from '@/types';

const TIERS: BudgetTier[] = ['everyday', 'mid-range', 'luxury'];

export function BudgetTierSelector({
  value,
  onChange,
}: {
  value: BudgetTier;
  onChange: (tier: BudgetTier) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Budget tier"
      className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2"
    >
      {TIERS.map((tier) => {
        const info = BUDGET_TIERS[tier];
        const active = value === tier;
        return (
          <button
            key={tier}
            type="button"
            role="radio"
            aria-checked={active}
            title={info.description}
            onClick={() => onChange(tier)}
            className="rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors text-left sm:text-center"
            style={
              active
                ? { background: 'var(--brand)', color: 'var(--brand-fg)', borderColor: 'var(--brand)' }
                : { background: 'var(--canvas-elevated)', color: 'var(--fg-muted)', borderColor: 'var(--border)' }
            }
          >
            {info.label}
            <span className="block font-mono text-[10px] opacity-80">{info.priceRangeINR}</span>
          </button>
        );
      })}
    </div>
  );
}
