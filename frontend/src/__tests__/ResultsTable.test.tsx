import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResultsTable } from '../components/ResultsTable';

describe('ResultsTable Component', () => {
  const mockResults = [
    {
      name: 'sample1.wav',
      status: 'success',
      result: {
        emotional_tone: 'neutral',
        emotional_intensity: 'low',
        background_noise_present: false,
        background_noise_type: '',
        background_noise_severity: 'none',
        audio_quality: 'clear',
        speaker_overlap_present: false,
        long_silence_present: false,
        confidence: 0.95,
      },
    },
  ];

  beforeEach(() => {
    HTMLAnchorElement.prototype.click = vi.fn();
  });

  it('renders results table with columns and file details', () => {
    render(<ResultsTable results={mockResults} />);
    expect(screen.getByText('Evaluation Results')).toBeInTheDocument();
    expect(screen.getByText('sample1.wav')).toBeInTheDocument();
    expect(screen.getByText('neutral')).toBeInTheDocument();
    expect(screen.getByText('clear')).toBeInTheDocument();
  });

  it('renders export buttons for JSON and CSV', () => {
    render(<ResultsTable results={mockResults} />);
    expect(screen.getByText('Export JSON')).toBeInTheDocument();
    expect(screen.getByText('Export CSV')).toBeInTheDocument();
  });

  it('triggers JSON export on click', () => {
    const createObjectURLMock = vi.fn(() => 'blob:mock-url');
    const revokeObjectURLMock = vi.fn();
    window.URL.createObjectURL = createObjectURLMock;
    window.URL.revokeObjectURL = revokeObjectURLMock;


    render(<ResultsTable results={mockResults} />);
    const jsonBtn = screen.getByText('Export JSON');
    fireEvent.click(jsonBtn);

    expect(createObjectURLMock).toHaveBeenCalled();
  });
});
