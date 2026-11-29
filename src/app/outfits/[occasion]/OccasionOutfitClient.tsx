'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronRight, Calendar, Shirt, Sparkles, Palette } from 'lucide-react';
import { OccasionConfig, Occasion } from '@/types';
import { OCCASION_LABELS } from './constants';

interface OccasionOutfitClientProps {
  occasion: string;
  label: string;
  description: string;
  config: OccasionConfig | undefined;
  tips: string[];
}

export function OccasionOutfitClient({ occasion, label, description, config, tips }: OccasionOutfitClientProps) {
  return (
    <>
      <section className="mb-16" aria-labelledby="test-title">
        <h2 id="test-title" className="text-3xl font-bold text-fg mb-6">Test Section for {label}</h2>
        <p className="text-fg-muted">Occasion: {occasion}, Config: {config ? 'exists' : 'undefined'}, Tips: {tips.length}</p>
      </section>
    </>
  );
}

function getFormalityLabel(formality: number): string {
  if (formality <= 1) return 'Very Casual';
  if (formality <= 2) return 'Casual';
  if (formality <= 3) return 'Smart Casual';
  if (formality <= 4) return 'Semi-Formal';
  return 'Formal';
}

function getOccasionPalettes(occasion: string): { name: string; colors: string[] }[] {
  const palettes: Record<string, { name: string; colors: string[] }[]> = {
    'college-fit': [
      { name: 'Casual Cool', colors: ['#1E3A5F', '#6B8E23', '#FFFFFF'] },
      { name: 'Warm Basics', colors: ['#C68958', '#F4E4BC', '#1E293B'] },
    ],
    'placement-interview': [
      { name: 'Power Professional', colors: ['#1E3A5F', '#FFFFFF', '#1A1A1A'] },
      { name: 'Authority', colors: ['#1A1A1A', '#F5F5DC', '#800020'] },
    ],
    'date-night': [
      { name: 'Romantic Glow', colors: ['#800020', '#1E3A5F', '#F5F5DC'] },
      { name: 'Intimate', colors: ['#6B8E23', '#C68958', '#FFFFFF'] },
    ],
    'shaadi-festive': [
      { name: 'Royal Jewel', colors: ['#0F5132', '#6F1D1B', '#F59E0B'] },
      { name: 'Festive Gold', colors: ['#F59E0B', '#1E3A5F', '#FFFFFF'] },
    ],
    'party-night-out': [
      { name: 'Bold Night', colors: ['#1A1A1A', '#EC4899', '#F59E0B'] },
      { name: 'Neon Pop', colors: ['#FFFFFF', '#00FFFF', '#1A1A1A'] },
    ],
    'navratri': [
      { name: 'Nine Nights', colors: ['#F59E0B', '#22C55E', '#6B7280'] },
      { name: 'Traditional', colors: ['#F97316', '#FFFFFF', '#EC4899'] },
    ],
    'diwali': [
      { name: 'Festival Lights', colors: ['#F59E0B', '#DC2626', '#0F5132'] },
      { name: 'Traditional', colors: ['#1E3A5F', '#F5F5DC', '#F59E0B'] },
    ],
    'holi': [
      { name: 'Color Canvas', colors: ['#FFFFFF', '#F59E0B', '#EC4899'] },
      { name: 'Playful', colors: ['#22C55E', '#3B82F6', '#F97316'] },
    ],
    'eid': [
      { name: 'Elegant Modest', colors: ['#FFFFFF', '#F5F5DC', '#1E3A5F'] },
      { name: 'Pastel Peace', colors: ['#A8D0E6', '#D8BFD8', '#F5F5DC'] },
    ],
    'karwa-chauth': [
      { name: 'Auspicious Red', colors: ['#DC2626', '#F59E0B', '#FFFFFF'] },
      { name: 'Traditional', colors: ['#800020', '#F59E0B', '#1E3A5F'] },
    ],
    'pongal': [
      { name: 'Harvest Fresh', colors: ['#F59E0B', '#22C55E', '#FFFFFF'] },
      { name: 'Earth Tones', colors: ['#C68958', '#6B8E23', '#F4E4BC'] },
    ],
    'onam': [
      { name: 'Kasavu Classic', colors: ['#FFFFFF', '#F59E0B', '#1E3A5F'] },
      { name: 'Floral', colors: ['#F97316', '#EC4899', '#22C55E'] },
    ],
  };
  return palettes[occasion] || [
    { name: 'Primary', colors: ['#312E81', '#6366F1', '#FFFFFF'] },
    { name: 'Secondary', colors: ['#1E3A5F', '#6B8E23', '#F5F5DC'] },
  ];
}