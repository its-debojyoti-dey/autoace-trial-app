import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, type Mocked } from 'vitest';
import axios from 'axios';
import { BatchUploader } from '../components/BatchUploader';

vi.mock('axios');
const mockedAxios = axios as Mocked<typeof axios>;

vi.mock('@clerk/clerk-react', () => ({
  useAuth: () => ({ getToken: async () => 'test_token' }),
}));

describe('BatchUploader Component', () => {
  it('renders upload instructions and file input', () => {
    render(<BatchUploader selectedMode="direct_gemini_flash" onBatchCreated={vi.fn()} />);

    expect(screen.getByText('Upload Evaluation Batch ZIP')).toBeInTheDocument();
    expect(screen.getByText(/Archive must contain audio files/i)).toBeInTheDocument();
    expect(screen.getByText('Select ZIP File')).toBeInTheDocument();
  });

  it('handles zip upload successfully and calls onBatchCreated with Auth header', async () => {
    const onBatchCreated = vi.fn();
    mockedAxios.post.mockResolvedValueOnce({
      data: { batch_id: 'batch-123-abc' },
    });

    render(<BatchUploader selectedMode="hybrid_gpt4o_mini" onBatchCreated={onBatchCreated} />);

    const file = new File(['fake zip content'], 'test.zip', { type: 'application/zip' });
    const input = screen.getByLabelText(/Select ZIP File/i, { selector: 'input' }) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:8000/api/evaluations/batch?mode=hybrid_gpt4o_mini',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: expect.stringMatching(/^Bearer/),
          }),
        })
      );
      expect(onBatchCreated).toHaveBeenCalledWith('batch-123-abc');
    });
  });

  it('displays error message when API upload fails', async () => {
    mockedAxios.post.mockRejectedValueOnce({
      response: { data: { detail: 'Invalid ZIP format' } },
    });

    render(<BatchUploader selectedMode="direct_gemini_flash" onBatchCreated={vi.fn()} />);

    const file = new File(['bad zip content'], 'bad.zip', { type: 'application/zip' });
    const input = screen.getByLabelText(/Select ZIP File/i, { selector: 'input' }) as HTMLInputElement;

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText('Invalid ZIP format')).toBeInTheDocument();
    });
  });
});
