import { Button } from '@dev.leejinw/ui';
import { useQueryClient } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { QueryProvider } from '@/app/providers/query-provider';

test('renders a design-system component inside the app QueryProvider', () => {
  const QueryClientProbe = () => {
    useQueryClient();
    return <Button type="button">Infrastructure smoke</Button>;
  };

  render(
    <QueryProvider>
      <QueryClientProbe />
    </QueryProvider>,
  );

  expect(screen.getByRole('button', { name: 'Infrastructure smoke' })).toBeTruthy();
});
