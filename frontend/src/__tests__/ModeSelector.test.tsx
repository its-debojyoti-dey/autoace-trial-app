import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { ModeSelector } from '../components/ModeSelector';

describe('ModeSelector Component', () => {
  it('renders both mode options with correct titles and cost estimation', () => {
    const handleSelect = vi.fn();
    render(<ModeSelector selectedMode="direct_gemini_flash" onSelectMode={handleSelect} />);

    expect(screen.getByText('Direct Multimodal Reasoning')).toBeInTheDocument();
    expect(screen.getByText(/Google Gemini 2.5 Flash/i)).toBeInTheDocument();
    expect(screen.getByText(/Est. ~\$0.0012 \/ min/i)).toBeInTheDocument();

    expect(screen.getByText('Hybrid Pipeline Engine')).toBeInTheDocument();
    expect(screen.getByText(/Local Librosa VAD Signal Processing \+ OpenAI GPT-4o-mini/i)).toBeInTheDocument();
    expect(screen.getByText(/Est. ~\$0.0002 \/ min/i)).toBeInTheDocument();
  });

  it('calls onSelectMode with selected mode when clicked', () => {
    const handleSelect = vi.fn();
    render(<ModeSelector selectedMode="direct_gemini_flash" onSelectMode={handleSelect} />);

    const hybridCard = screen.getByText('Hybrid Pipeline Engine').closest('[role="button"]');
    if (hybridCard) {
      fireEvent.click(hybridCard);
    }
    expect(handleSelect).toHaveBeenCalledWith('hybrid_gpt4o_mini');
  });

  it('supports keyboard navigation and selection via Enter and Space keys', () => {
    const handleSelect = vi.fn();
    render(<ModeSelector selectedMode="direct_gemini_flash" onSelectMode={handleSelect} />);

    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);

    fireEvent.keyDown(buttons[1], { key: 'Enter' });
    expect(handleSelect).toHaveBeenCalledWith('hybrid_gpt4o_mini');

    fireEvent.keyDown(buttons[0], { key: ' ' });
    expect(handleSelect).toHaveBeenCalledWith('direct_gemini_flash');
  });
});

