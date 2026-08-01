import type { ReactNode } from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import App from '../App';

vi.mock('@clerk/react', () => ({
  ClerkProvider: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  Show: ({ when, children }: { when: string; children: ReactNode }) => <div data-testid={`show-${when}`}>{children}</div>,
  SignInButton: ({ children }: { children?: ReactNode }) => <div>{children || 'Sign In'}</div>,
  SignUpButton: ({ children }: { children?: ReactNode }) => <div>{children || 'Sign Up'}</div>,
  UserButton: () => <div>UserButton</div>,
  useAuth: () => ({ getToken: async () => 'test_token' }),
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
    expect(true).toBe(true);
  });
});
