import React from 'react';
import { CUSTOMER_PROFILES, TOPPING_LABELS } from '../data/restaurants';
import { Customer, DishOrderSpec } from '../types/game';
import { FoodVisual } from './FoodVisuals';
import { Check, Clock, Flame } from 'lucide-react';

interface CustomerSpriteProps {
  customer: Customer;
  onServeClick: (customerId: string) => void;
  canReceiveAnything: boolean;
  compact?: boolean;
}

export const CustomerSprite: React.FC<CustomerSpriteProps> = ({
  customer,
  onServeClick,
  canReceiveAnything,
  compact = false,
}) => {
  const profile = CUSTOMER_PROFILES[customer.avatarId % CUSTOMER_PROFILES.length];
  const patiencePct = Math.max(0, Math.min(100, (customer.patience / customer.maxPatience) * 100));

  const patienceColor =
    customer.mood === 'happy'
      ? 'bg-emerald-500'
      : customer.mood === 'waiting'
        ? 'bg-amber-500'
        : 'bg-rose-600';

  const moodLabel =
    customer.mood === 'happy' ? 'سعيد' : customer.mood === 'waiting' ? 'ينتظر' : 'مستعجل!';

  return (
    <button
      type="button"
      onClick={() => onServeClick(customer.id)}
      className={`group relative flex flex-col items-center justify-end transition-transform duration-150 focus:outline-none ${
        canReceiveAnything ? 'hover:-translate-y-1 cursor-pointer' : 'cursor-default'
      }`}
      aria-label={`الزبون ${customer.name}`}
    >
      {/* Order Speech Bubble */}
      <div
        className={`relative z-20 w-full rounded-2xl border-2 bg-[#FFFDF9] text-[#1E1410] shadow-lg transition-transform ${
          compact ? 'mb-1 max-w-[138px] p-1' : 'mb-1.5 max-w-[172px] p-1.5 sm:p-2'
        } ${
          canReceiveAnything
            ? 'border-amber-500 ring-2 ring-amber-400/50 scale-[1.02]'
            : customer.mood === 'impatient'
              ? 'border-rose-500'
              : 'border-[#E7D8C9]'
        }`}
      >
        {/* Patience bar + text label (no hue-only) */}
        <div
          className={`flex items-center justify-between gap-1 font-bold ${
            compact ? 'mb-0.5 text-[9.5px]' : 'mb-1.5 text-[11px]'
          }`}
        >
          <span className="truncate text-[#44332A]">{customer.name}</span>
          <span
            className={`inline-flex items-center gap-0.5 whitespace-nowrap ${
              customer.mood === 'impatient'
                ? 'text-rose-600'
                : customer.mood === 'waiting'
                  ? 'text-amber-700'
                  : 'text-emerald-700'
            }`}
          >
            {customer.mood === 'impatient' ? (
              <Flame className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
            ) : (
              <Clock className={compact ? 'h-2.5 w-2.5' : 'h-3 w-3'} />
            )}
            {moodLabel}
          </span>
        </div>

        <div
          className={`w-full overflow-hidden rounded-full bg-stone-200 ${
            compact ? 'mb-1 h-1.5' : 'mb-2 h-2'
          }`}
        >
          <div
            className={`h-full transition-all duration-150 ${patienceColor}`}
            style={{ width: `${patiencePct}%` }}
          />
        </div>

        {/* Requested Orders */}
        <div className={`flex flex-wrap items-center justify-center ${compact ? 'gap-1' : 'gap-1.5'}`}>
          {customer.orders.map((order: DishOrderSpec) => (
            <div
              key={order.id}
              className={`relative flex flex-col items-center rounded-xl border transition-opacity ${
                compact ? 'px-1 py-0.5' : 'px-1.5 py-1'
              } ${
                order.delivered
                  ? 'border-emerald-300 bg-emerald-50 opacity-50'
                  : 'border-stone-200 bg-white shadow-xs'
              }`}
            >
              <FoodVisual type={order.itemType} toppings={order.toppings} size={compact ? 26 : 38} />
              {order.toppings.length > 0 && !order.delivered && (
                <div
                  className={`mt-0.5 flex flex-wrap justify-center gap-0.5 font-bold leading-tight text-amber-900 ${
                    compact ? 'max-w-[54px] text-[7.5px]' : 'max-w-[74px] text-[9px]'
                  }`}
                >
                  {order.toppings.map((t, idx) => (
                    <span key={t}>
                      {TOPPING_LABELS[t]}
                      {idx < order.toppings.length - 1 ? '،' : ''}
                    </span>
                  ))}
                </div>
              )}
              {order.delivered && (
                <span className="absolute inset-0 flex items-center justify-center rounded-xl bg-emerald-500/20">
                  <Check className="h-4 w-4 text-emerald-700 stroke-[3]" />
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Bubble tail */}
        <div className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-inherit bg-[#FFFDF9]" />
      </div>

      {/* Expressive Character Avatar SVG */}
      <div
        className={`relative transition-transform duration-150 ${
          customer.mood === 'impatient' ? 'animate-sizzle' : ''
        }`}
      >
        <svg
          width={compact ? 56 : 82}
          height={compact ? 50 : 74}
          viewBox="0 0 90 82"
          className="drop-shadow-md"
        >
          {/* Torso / Shirt */}
          <path
            d="M16 82 C16 60 74 60 74 82 Z"
            fill={profile.shirt}
            stroke="#1C1917"
            strokeWidth="2.5"
          />
          {/* Neck */}
          <rect x="38" y="48" width="14" height="14" fill={profile.skin} />
          {/* Hair Back / Hijab */}
          {profile.style === 'hijab' && (
            <path
              d="M22 40 C22 14 68 14 68 40 L72 68 L18 68 Z"
              fill={profile.shirt}
              stroke="#1C1917"
              strokeWidth="2.5"
            />
          )}
          {profile.style === 'long' && (
            <path
              d="M22 36 C22 14 68 14 68 36 L68 62 L22 62 Z"
              fill={profile.hair}
              stroke="#1C1917"
              strokeWidth="2"
            />
          )}
          {/* Head */}
          <circle
            cx="45"
            cy="35"
            r="20"
            fill={profile.skin}
            stroke="#1C1917"
            strokeWidth="2.5"
          />
          {/* Top Hair */}
          {profile.style !== 'hijab' && (
            <path
              d="M25 32 C25 14 65 14 65 32 C58 24 32 24 25 32 Z"
              fill={profile.hair}
              stroke="#1C1917"
              strokeWidth="2"
            />
          )}
          {/* Eyes */}
          <circle cx="38" cy="34" r="2.4" fill="#1C1917" />
          <circle cx="52" cy="34" r="2.4" fill="#1C1917" />
          {/* Eyebrows based on mood */}
          {customer.mood === 'impatient' ? (
            <>
              <line x1="34" y1="27" x2="41" y2="30" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="56" y1="27" x2="49" y2="30" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
              {/* Sweat drop */}
              <path d="M62 24 Q65 29 62 32 Q59 29 62 24 Z" fill="#38BDF8" />
            </>
          ) : (
            <>
              <line x1="34" y1="29" x2="41" y2="29" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
              <line x1="49" y1="29" x2="56" y2="29" stroke="#1C1917" strokeWidth="2" strokeLinecap="round" />
            </>
          )}
          {/* Mouth based on mood */}
          {customer.mood === 'happy' && (
            <path d="M37 43 Q45 51 53 43" fill="none" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {customer.mood === 'waiting' && (
            <line x1="39" y1="45" x2="51" y2="45" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {customer.mood === 'impatient' && (
            <path d="M38 48 Q45 42 52 48" fill="none" stroke="#1C1917" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {profile.style === 'beard' && (
            <path d="M29 44 Q45 58 61 44" fill="none" stroke={profile.hair} strokeWidth="3.5" strokeLinecap="round" />
          )}
        </svg>
      </div>
    </button>
  );
};
