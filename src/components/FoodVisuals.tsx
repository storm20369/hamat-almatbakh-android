import React from 'react';
import { OrderItemType, PlatedDish, ToppingId } from '../types/game';

interface FoodVisualProps {
  type:
    | OrderItemType
    | 'raw_patty'
    | 'cooked_patty'
    | 'burnt_patty'
    | 'raw_hotdog'
    | 'cooked_hotdog'
    | 'burnt_hotdog'
    | 'hotdog_bun'
    | 'raw_croissant'
    | 'cooked_croissant'
    | 'burnt_croissant'
    | 'raw_cupcake'
    | 'cooked_cupcake'
    | 'burnt_cupcake'
    | 'raw_waffle'
    | 'cooked_waffle'
    | 'burnt_waffle'
    | 'raw_kebab'
    | 'cooked_kebab'
    | 'burnt_kebab'
    | 'raw_tawook'
    | 'cooked_tawook'
    | 'burnt_tawook'
    | 'shawarma_meat'
    | 'bun'
    | 'pita'
    | ToppingId;
  toppings?: ToppingId[];
  size?: number;
  className?: string;
}

export const FoodVisual: React.FC<FoodVisualProps> = ({
  type,
  toppings = [],
  size = 56,
  className = '',
}) => {
  const has = (t: ToppingId) => toppings.includes(t);

  switch (type) {
    case 'raw_patty':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="36" rx="22" ry="11" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2.5" />
          <ellipse cx="32" cy="33" rx="20" ry="9" fill="#EF4444" />
          <circle cx="24" cy="32" r="1.5" fill="#FECACA" />
          <circle cx="38" cy="34" r="1.5" fill="#FECACA" />
        </svg>
      );
    case 'cooked_patty':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="36" rx="22" ry="11" fill="#451A03" stroke="#290F02" strokeWidth="2.5" />
          <ellipse cx="32" cy="33" rx="20" ry="9" fill="#78350F" />
          <line x1="20" y1="30" x2="28" y2="36" stroke="#290F02" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="30" y1="29" x2="38" y2="36" stroke="#290F02" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="30" x2="46" y2="35" stroke="#290F02" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'raw_hotdog':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="12" y="26" width="40" height="12" rx="6" fill="#F87171" stroke="#991B1B" strokeWidth="2" transform="rotate(-12 32 32)" />
        </svg>
      );
    case 'cooked_hotdog':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="12" y="26" width="40" height="12" rx="6" fill="#B45309" stroke="#451A03" strokeWidth="2" transform="rotate(-12 32 32)" />
          <line x1="22" y1="26" x2="25" y2="36" stroke="#451A03" strokeWidth="2" />
          <line x1="32" y1="24" x2="35" y2="34" stroke="#451A03" strokeWidth="2" />
          <line x1="42" y1="22" x2="45" y2="32" stroke="#451A03" strokeWidth="2" />
        </svg>
      );
    case 'hotdog_bun':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="48" rx="24" ry="6" fill="#E2E8F0" />
          <rect x="12" y="28" width="40" height="15" rx="7.5" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <line x1="18" y1="34" x2="46" y2="34" stroke="#B45309" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'hotdog_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="52" rx="25" ry="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="12" y="30" width="40" height="16" rx="8" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <rect x="10" y="27" width="44" height="10" rx="5" fill="#B45309" stroke="#451A03" strokeWidth="2" />
          {has('cheese') && (
            <path d="M16 28 Q24 35 32 28 Q40 35 48 28" stroke="#FBBF24" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          )}
          {has('mustard') && (
            <path d="M15 31 Q21 25 27 31 Q33 25 39 31 Q45 25 50 31" stroke="#FDE047" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </svg>
      );
    case 'burnt_patty':
    case 'burnt_hotdog':
    case 'burnt_croissant':
    case 'burnt_cupcake':
    case 'burnt_waffle':
    case 'burnt_kebab':
    case 'burnt_tawook':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="37" rx="21" ry="10" fill="#18181B" stroke="#09090B" strokeWidth="2.5" />
          <ellipse cx="32" cy="33" rx="18" ry="8" fill="#27272A" />
          <path d="M24 22 Q20 14 26 8" stroke="#71717A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <path d="M36 20 Q40 12 34 6" stroke="#71717A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <line x1="24" y1="30" x2="40" y2="38" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="40" y1="30" x2="24" y2="38" stroke="#EF4444" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'bun':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="48" rx="24" ry="7" fill="#E2E8F0" />
          <rect x="13" y="38" width="38" height="9" rx="4.5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <path d="M13 33 C13 18 51 18 51 33 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="24" cy="25" r="1.4" fill="#FEF3C7" />
          <circle cx="33" cy="23" r="1.4" fill="#FEF3C7" />
          <circle cx="40" cy="26" r="1.4" fill="#FEF3C7" />
        </svg>
      );
    case 'burger_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="54" rx="25" ry="6" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="14" y="42" width="36" height="8" rx="4" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          {has('tomato') && (
            <rect x="15" y="38" width="34" height="5" rx="2" fill="#EF4444" stroke="#991B1B" strokeWidth="1.5" />
          )}
          {has('lettuce') && (
            <path d="M12 37 Q18 32 24 37 Q30 31 36 37 Q42 32 52 37 L50 40 L14 40 Z" fill="#22C55E" stroke="#15803D" strokeWidth="1.5" />
          )}
          <rect x="13" y="30" width="38" height="8" rx="4" fill="#5C2D16" stroke="#290F02" strokeWidth="2" />
          {has('cheese') && (
            <path d="M13 30 L51 30 L48 35 L38 31 L32 37 L24 31 L16 35 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          )}
          {has('mustard') && (
            <path d="M18 29 Q25 32 32 29 Q39 32 46 29" stroke="#FDE047" strokeWidth="2" fill="none" />
          )}
          <path d="M14 29 C14 14 50 14 50 29 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <circle cx="24" cy="22" r="1.4" fill="#FEF3C7" />
          <circle cx="33" cy="19" r="1.4" fill="#FEF3C7" />
          <circle cx="40" cy="23" r="1.4" fill="#FEF3C7" />
        </svg>
      );
    case 'fries':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="18" y="13" width="5" height="22" rx="1.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" transform="rotate(-8 20 24)" />
          <rect x="25" y="10" width="5" height="24" rx="1.5" fill="#FDE047" stroke="#B45309" strokeWidth="1.5" />
          <rect x="32" y="11" width="5" height="24" rx="1.5" fill="#FBBF24" stroke="#B45309" strokeWidth="1.5" />
          <rect x="39" y="13" width="5" height="22" rx="1.5" fill="#FACC15" stroke="#B45309" strokeWidth="1.5" transform="rotate(8 41 24)" />
          <path d="M16 28 L48 28 L43 54 L21 54 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="32" cy="41" r="5" fill="#FBBF24" />
        </svg>
      );
    case 'nuggets':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M14 32 L50 32 L45 53 L19 53 Z" fill="#F59E0B" stroke="#78350F" strokeWidth="2" />
          <ellipse cx="24" cy="28" rx="8" ry="6" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
          <ellipse cx="38" cy="27" rx="8" ry="6" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" />
          <ellipse cx="31" cy="21" rx="8" ry="5.5" fill="#F59E0B" stroke="#78350F" strokeWidth="1.5" />
        </svg>
      );
    case 'cola':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M35 8 L43 8 L36 22" stroke="#F8FAFC" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M20 20 L44 20 L40 54 L24 54 Z" fill="#991B1B" stroke="#450A0A" strokeWidth="2" strokeLinejoin="round" />
          <rect x="18" y="17" width="28" height="5" rx="2" fill="#E2E8F0" stroke="#475569" strokeWidth="1.5" />
          <rect x="22" y="31" width="20" height="10" fill="#F8FAFC" opacity="0.9" />
          <circle cx="29" cy="26" r="2" fill="#FEF3C7" opacity="0.7" />
        </svg>
      );
    case 'milkshake':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M35 6 L43 6 L37 18" stroke="#FB7185" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M21 24 L43 24 L39 54 L25 54 Z" fill="#F472B6" stroke="#9D174D" strokeWidth="2" />
          <path d="M19 24 C19 13 45 13 45 24 Z" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="32" cy="12" r="4" fill="#E11D48" />
        </svg>
      );
    case 'cheese':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M12 40 L34 18 L52 34 L52 46 L12 46 Z" fill="#FBBF24" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="26" cy="39" r="3" fill="#D97706" />
          <circle cx="40" cy="38" r="2.5" fill="#D97706" />
        </svg>
      );
    case 'lettuce':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <circle cx="32" cy="34" r="18" fill="#22C55E" stroke="#15803D" strokeWidth="2.5" />
          <path d="M20 34 Q26 24 32 30 Q38 22 44 34" fill="none" stroke="#86EFAC" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'tomato':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <circle cx="32" cy="34" r="17" fill="#EF4444" stroke="#991B1B" strokeWidth="2.5" />
          <circle cx="32" cy="34" r="11" fill="#FCA5A5" opacity="0.45" />
          <circle cx="27" cy="31" r="1.5" fill="#FEF08A" />
          <circle cx="37" cy="31" r="1.5" fill="#FEF08A" />
          <circle cx="32" cy="39" r="1.5" fill="#FEF08A" />
        </svg>
      );
    case 'mustard':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="23" y="22" width="18" height="30" rx="5" fill="#FACC15" stroke="#A16207" strokeWidth="2" />
          <path d="M28 22 L32 10 L36 22 Z" fill="#EAB308" stroke="#A16207" strokeWidth="1.5" />
        </svg>
      );
    case 'raw_croissant':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M12 38 C16 24 48 24 52 38 C46 43 18 43 12 38 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <path d="M24 28 L26 40 M32 26 L32 41 M40 28 L38 40" stroke="#D97706" strokeWidth="1.5" />
        </svg>
      );
    case 'cooked_croissant':
    case 'croissant_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="50" rx="24" ry="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M12 40 C16 23 48 23 52 40 C46 46 18 46 12 40 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <path d="M23 28 L25 43 M32 26 L32 44 M41 28 L39 43" stroke="#92400E" strokeWidth="2" />
          {has('cream') && (
            <path d="M22 28 Q32 16 42 28 Q32 32 22 28 Z" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
          )}
          {has('chocolate') && (
            <path d="M20 31 Q26 37 32 31 Q38 37 44 31" stroke="#451A03" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          )}
          {has('pistachio') && (
            <>
              <circle cx="28" cy="27" r="2" fill="#4ADE80" />
              <circle cx="36" cy="27" r="2" fill="#4ADE80" />
            </>
          )}
          {has('strawberry') && (
            <circle cx="32" cy="23" r="5" fill="#E11D48" stroke="#881337" strokeWidth="1.5" />
          )}
        </svg>
      );
    case 'raw_cupcake':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M20 34 L44 34 L40 50 L24 50 Z" fill="#FCA5A5" stroke="#991B1B" strokeWidth="2" />
          <path d="M18 34 C18 24 46 24 46 34 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
        </svg>
      );
    case 'cooked_cupcake':
    case 'cupcake_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="54" rx="21" ry="5" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <path d="M20 35 L44 35 L40 52 L24 52 Z" fill="#EC4899" stroke="#831843" strokeWidth="2" />
          <path d="M17 35 C17 22 47 22 47 35 Z" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          {has('cream') && (
            <path d="M18 29 C20 18 44 18 46 29 C38 33 26 33 18 29 Z" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
          )}
          {has('chocolate') && (
            <path d="M21 25 Q27 31 32 25 Q37 31 43 25" stroke="#451A03" strokeWidth="3" fill="none" strokeLinecap="round" />
          )}
          {has('pistachio') && (
            <>
              <circle cx="26" cy="24" r="2" fill="#4ADE80" />
              <circle cx="38" cy="24" r="2" fill="#4ADE80" />
            </>
          )}
          {has('strawberry') && (
            <circle cx="32" cy="18" r="5" fill="#E11D48" stroke="#881337" strokeWidth="1.5" />
          )}
        </svg>
      );
    case 'raw_waffle':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="14" y="20" width="36" height="24" rx="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <line x1="26" y1="22" x2="26" y2="42" stroke="#F59E0B" strokeWidth="1.5" />
          <line x1="38" y1="22" x2="38" y2="42" stroke="#F59E0B" strokeWidth="1.5" />
          <line x1="16" y1="32" x2="48" y2="32" stroke="#F59E0B" strokeWidth="1.5" />
        </svg>
      );
    case 'cooked_waffle':
    case 'waffle_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="52" rx="24" ry="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="14" y="22" width="36" height="24" rx="5" fill="#D97706" stroke="#78350F" strokeWidth="2" />
          <line x1="26" y1="24" x2="26" y2="44" stroke="#92400E" strokeWidth="2" />
          <line x1="38" y1="24" x2="38" y2="44" stroke="#92400E" strokeWidth="2" />
          <line x1="16" y1="34" x2="48" y2="34" stroke="#92400E" strokeWidth="2" />
          {has('cream') && (
            <circle cx="32" cy="24" r="7" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
          )}
          {has('chocolate') && (
            <path d="M18 30 Q26 36 32 30 Q38 36 46 30" stroke="#451A03" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          )}
          {has('pistachio') && (
            <>
              <circle cx="24" cy="28" r="2.2" fill="#4ADE80" />
              <circle cx="40" cy="28" r="2.2" fill="#4ADE80" />
            </>
          )}
          {has('strawberry') && (
            <circle cx="32" cy="20" r="4.5" fill="#E11D48" stroke="#881337" strokeWidth="1.5" />
          )}
        </svg>
      );
    case 'coffee':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="30" cy="50" rx="18" ry="5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M16 26 L44 26 L40 48 L20 48 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="2" />
          <path d="M43 30 C50 30 50 42 41 42" fill="none" stroke="#475569" strokeWidth="3" />
          <ellipse cx="30" cy="26" rx="13" ry="3.5" fill="#5C2D16" />
          <path d="M25 18 Q23 12 27 8 M34 18 Q32 12 36 8" stroke="#E2E8F0" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'orange_juice':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M22 18 L42 18 L39 52 L25 52 Z" fill="#FB923C" stroke="#9A3412" strokeWidth="2" />
          <circle cx="41" cy="18" r="6" fill="#F97316" stroke="#FEF08A" strokeWidth="2" />
          <rect x="26" y="25" width="5" height="5" rx="1" fill="#FEF3C7" opacity="0.7" />
        </svg>
      );
    case 'hot_chocolate':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M16 24 L42 24 L39 50 L19 50 Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <path d="M41 28 C48 28 48 40 40 40" fill="none" stroke="#451A03" strokeWidth="3" />
          <ellipse cx="29" cy="24" rx="12" ry="3.5" fill="#451A03" />
          <rect x="23" y="19" width="6" height="5" rx="1.5" fill="#FFFBEB" />
          <rect x="30" y="20" width="6" height="5" rx="1.5" fill="#FFFBEB" />
        </svg>
      );
    case 'cream':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M16 44 C16 32 48 32 48 44 Z" fill="#FFFBEB" stroke="#94A3B8" strokeWidth="2" />
          <path d="M22 36 C22 24 42 24 42 36 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
          <path d="M28 27 C28 19 36 19 36 27 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="2" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M20 26 C20 18 44 18 44 26 C44 40 35 50 32 50 C29 50 20 40 20 26 Z" fill="#E11D48" stroke="#881337" strokeWidth="2" />
          <path d="M24 20 L32 24 L40 20 L34 16 Z" fill="#22C55E" />
        </svg>
      );
    case 'chocolate':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="18" y="18" width="28" height="28" rx="4" fill="#451A03" stroke="#290F02" strokeWidth="2" />
          <line x1="32" y1="18" x2="32" y2="46" stroke="#78350F" strokeWidth="2" />
          <line x1="18" y1="32" x2="46" y2="32" stroke="#78350F" strokeWidth="2" />
        </svg>
      );
    case 'pistachio':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="40" rx="18" ry="8" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <circle cx="26" cy="34" r="5" fill="#4ADE80" stroke="#166534" strokeWidth="1.5" />
          <circle cx="38" cy="34" r="5" fill="#86EFAC" stroke="#166534" strokeWidth="1.5" />
          <circle cx="32" cy="29" r="5" fill="#22C55E" stroke="#166534" strokeWidth="1.5" />
        </svg>
      );
    case 'raw_kebab':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <line x1="10" y1="48" x2="54" y2="16" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <rect x="20" y="24" width="24" height="14" rx="6" fill="#EF4444" stroke="#991B1B" strokeWidth="2" transform="rotate(-36 32 32)" />
        </svg>
      );
    case 'cooked_kebab':
    case 'kebab_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="50" rx="25" ry="7" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <ellipse cx="32" cy="44" rx="20" ry="6" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
          <rect x="14" y="30" width="36" height="9" rx="4.5" fill="#78350F" stroke="#451A03" strokeWidth="2" />
          <rect x="16" y="38" width="32" height="8" rx="4" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          {has('grilled_tomato') && (
            <circle cx="45" cy="36" r="5" fill="#EF4444" stroke="#7F1D1D" strokeWidth="1.5" />
          )}
          {has('garlic') && (
            <circle cx="20" cy="36" r="4.5" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
          )}
          {has('tahini') && (
            <path d="M22 33 Q32 38 42 33" stroke="#FEF3C7" strokeWidth="2.5" fill="none" />
          )}
          {has('pickles') && (
            <ellipse cx="32" cy="33" rx="6" ry="2.5" fill="#84CC16" stroke="#3F6212" strokeWidth="1.5" />
          )}
        </svg>
      );
    case 'raw_tawook':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <line x1="12" y1="48" x2="52" y2="16" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="20" y="31" width="9" height="9" rx="2" fill="#FDBA74" stroke="#C2410C" strokeWidth="1.5" />
          <rect x="30" y="23" width="9" height="9" rx="2" fill="#FB923C" stroke="#C2410C" strokeWidth="1.5" />
        </svg>
      );
    case 'cooked_tawook':
    case 'tawook_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="50" rx="25" ry="7" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <ellipse cx="32" cy="44" rx="20" ry="6" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
          <rect x="16" y="32" width="10" height="10" rx="2.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.5" />
          <rect x="27" y="30" width="10" height="10" rx="2.5" fill="#F97316" stroke="#7C2D12" strokeWidth="1.5" />
          <rect x="38" y="32" width="10" height="10" rx="2.5" fill="#EA580C" stroke="#7C2D12" strokeWidth="1.5" />
          {has('garlic') && <circle cx="20" cy="40" r="4.5" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />}
          {has('tahini') && <path d="M22 35 Q32 40 42 35" stroke="#FEF3C7" strokeWidth="2.5" fill="none" />}
          {has('pickles') && <ellipse cx="32" cy="39" rx="5" ry="2.2" fill="#84CC16" />}
          {has('grilled_tomato') && <circle cx="44" cy="40" r="4.5" fill="#EF4444" />}
        </svg>
      );
    case 'pita':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="40" rx="22" ry="12" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
          <circle cx="26" cy="38" r="2" fill="#D97706" opacity="0.4" />
          <circle cx="38" cy="42" r="2.5" fill="#D97706" opacity="0.4" />
        </svg>
      );
    case 'shawarma_meat':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M18 40 C20 26 44 26 46 40 Z" fill="#92400E" stroke="#451A03" strokeWidth="2" />
          <path d="M22 36 L40 36" stroke="#D97706" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'shawarma_dish':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="52" rx="24" ry="6" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="1.5" />
          <g transform="rotate(-12 32 34)">
            <rect x="13" y="25" width="38" height="17" rx="8" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
            <rect x="40" y="27" width="9" height="13" rx="4" fill="#78350F" />
            {has('garlic') && <circle cx="44" cy="32" r="3.5" fill="#FFFFFF" />}
            {has('tahini') && <path d="M36 30 Q41 34 45 30" stroke="#FEF3C7" strokeWidth="2" fill="none" />}
            {has('pickles') && <rect x="38" y="34" width="6" height="3" rx="1" fill="#84CC16" />}
            {has('grilled_tomato') && <circle cx="41" cy="29" r="3" fill="#EF4444" />}
          </g>
        </svg>
      );
    case 'hummus':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="40" rx="22" ry="12" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <ellipse cx="32" cy="38" rx="17" ry="8.5" fill="#FDE68A" />
          <circle cx="32" cy="38" r="4" fill="#84CC16" opacity="0.85" />
          <circle cx="32" cy="38" r="1.8" fill="#DC2626" />
        </svg>
      );
    case 'mint_tea':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M21 24 L43 24 L40 52 L24 52 Z" fill="#D97706" opacity="0.88" stroke="#78350F" strokeWidth="2" />
          <path d="M23 24 L41 24 L40 31 L24 31 Z" fill="#FDE68A" opacity="0.4" />
          <ellipse cx="32" cy="24" rx="10" ry="3" fill="#22C55E" />
          <path d="M27 16 Q25 10 29 7" stroke="#E2E8F0" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'ayran':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M21 20 L43 20 L40 52 L24 52 Z" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          <ellipse cx="32" cy="21" rx="10" ry="3" fill="#E2E8F0" />
          <ellipse cx="32" cy="21" rx="4" ry="2" fill="#22C55E" />
        </svg>
      );
    case 'pomegranate':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <path d="M21 20 L43 20 L40 52 L24 52 Z" fill="#BE123C" stroke="#881337" strokeWidth="2" />
          <ellipse cx="32" cy="20" rx="10" ry="3" fill="#FB7185" />
          <circle cx="29" cy="28" r="2" fill="#FECDD3" opacity="0.7" />
        </svg>
      );
    case 'garlic':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="40" rx="16" ry="7" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <path d="M20 38 C20 26 44 26 44 38 Z" fill="#FFFBEB" stroke="#CBD5E1" strokeWidth="1.5" />
        </svg>
      );
    case 'tahini':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <ellipse cx="32" cy="40" rx="16" ry="7" fill="#E2E8F0" stroke="#64748B" strokeWidth="2" />
          <path d="M20 38 C20 28 44 28 44 38 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="1.5" />
        </svg>
      );
    case 'pickles':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <rect x="18" y="26" width="28" height="12" rx="6" fill="#84CC16" stroke="#3F6212" strokeWidth="2" transform="rotate(-15 32 32)" />
          <circle cx="28" cy="32" r="1.5" fill="#3F6212" />
          <circle cx="37" cy="30" r="1.5" fill="#3F6212" />
        </svg>
      );
    case 'grilled_tomato':
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className}>
          <circle cx="32" cy="34" r="15" fill="#EF4444" stroke="#7F1D1D" strokeWidth="2" />
          <line x1="22" y1="29" x2="42" y2="29" stroke="#450A0A" strokeWidth="2" />
          <line x1="20" y1="36" x2="44" y2="36" stroke="#450A0A" strokeWidth="2" />
        </svg>
      );
    default:
      return null;
  }
};

export const PlatedDishVisual: React.FC<{ plate: PlatedDish; size?: number }> = ({
  plate,
  size = 58,
}) => {
  if (!plate.baseType) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <ellipse cx="32" cy="44" rx="24" ry="8" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
        <ellipse cx="32" cy="43" rx="16" ry="4.5" fill="#E2E8F0" />
      </svg>
    );
  }

  if (plate.baseType === 'empty_bun') return <FoodVisual type="bun" size={size} />;
  if (plate.baseType === 'hotdog_bun') return <FoodVisual type="hotdog_bun" size={size} />;
  if (plate.baseType === 'pita') return <FoodVisual type="pita" size={size} />;
  if (plate.baseType === 'burger') return <FoodVisual type="burger_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'hotdog') return <FoodVisual type="hotdog_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'croissant') return <FoodVisual type="croissant_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'cupcake') return <FoodVisual type="cupcake_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'waffle') return <FoodVisual type="waffle_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'shawarma') return <FoodVisual type="shawarma_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'kebab') return <FoodVisual type="kebab_dish" toppings={plate.toppings} size={size} />;
  if (plate.baseType === 'tawook') return <FoodVisual type="tawook_dish" toppings={plate.toppings} size={size} />;

  return null;
};
