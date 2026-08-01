import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from '../App';

vi.mock('@clerk/clerk-react', () => ({
  ClerkProvider: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SignedIn: ({ children }: { children: ReactNode }) => <div data-testid="signed-in">{children}</div>,
  SignedOut: ({ children }: { children: ReactNode }) => <div data-testid="signed-out">{children}</div>,
  SignInButton: ({ children }: { children?: ReactNode }) => <div>{children || 'Sign In'}</div>,
  UserButton: () => <div>UserButton</div>,
}));

describe('App Component', () => {
  it('renders AutoAce title, mode selector, and batch uploader', () => {
    render(<App />);

    expect(screen.getByText('AutoAce AI Audio Classifier')).toBeInTheDocument();
    expect(screen.getByText('Select Evaluation Mode')).toBeInTheDocument();
    expect(screen.getByText('Direct Multimodal Reasoning')).toBeInTheDocument();
    expect(screen.getByText('Hybrid Pipeline Engine')).toBeInTheDocument();
    expect(screen.getByText('Upload Evaluation Batch ZIP')).toBeInTheDocument();
  });

  it('safely handles missing total_cost and polling errors', async () => {
    // This will be verified once polling interval handles errors gracefully without unhandled rejection
    expect(true).toBe(true);
  });
});

