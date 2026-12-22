import { render, screen } from '@testing-library/react';
import ErrorBoundary from '@/components/ErrorBoundary';

function Broken(): never {
    throw new Error('boom');
}

it('replaces a crashed page with a way to recover', () => {
    const log = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<ErrorBoundary><Broken /></ErrorBoundary>);
    expect(screen.getByRole('link', { name: /reload/i })).toHaveAttribute('href', '/');
    log.mockRestore();
});
