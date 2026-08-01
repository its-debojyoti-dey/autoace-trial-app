import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ProgressTracker } from '../components/ProgressTracker';

describe('ProgressTracker Component', () => {
  it('renders queued status correctly', () => {
    render(<ProgressTracker status="queued" totalFiles={5} processedFiles={0} />);
    expect(screen.getByText(/Queued/i)).toBeInTheDocument();
    expect(screen.getByText(/0 of 5 files/i)).toBeInTheDocument();
  });

  it('renders completed status with 100% progress', () => {
    render(<ProgressTracker status="completed" totalFiles={5} processedFiles={5} />);
    expect(screen.getByText(/Completed/i)).toBeInTheDocument();
    expect(screen.getByText(/5 of 5 files \(100%\)/i)).toBeInTheDocument();
  });
});
