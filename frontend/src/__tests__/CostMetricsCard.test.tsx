import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { CostMetricsCard } from '../components/CostMetricsCard';

describe('CostMetricsCard Component', () => {
  it('renders total cost and mode analytics', () => {
    render(
      <CostMetricsCard
        mode="direct_gemini_flash"
        totalCost={0.0012}
        totalFiles={4}
      />
    );

    expect(screen.getByText('Cost & Performance Analytics')).toBeInTheDocument();
    expect(screen.getByText(/\$0.0012/)).toBeInTheDocument();
    expect(screen.getByText('Direct Multimodal Reasoning (Gemini Flash 2.0)')).toBeInTheDocument();
    expect(screen.getByText(/Within Ceiling Limit/i)).toBeInTheDocument();
  });

  it('renders hybrid pipeline mode correctly', () => {
    render(
      <CostMetricsCard
        mode="hybrid_gpt4o_mini"
        totalCost={0.0008}
        totalFiles={2}
      />
    );

    expect(screen.getByText('Hybrid Pipeline Engine (GPT-4o-mini + Acoustic Analyzer)')).toBeInTheDocument();
  });
});
