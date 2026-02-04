/**
 * Unit tests for FilterableList components
 */

import { describe, test, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { FilterableList, Item } from './index';

// Sample test data
const sampleItems: Item[] = [
  {
    id: '1',
    title: 'Project Alpha',
    category: 'Development',
    status: 'active',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: '2',
    title: 'Design Review',
    category: 'Design',
    status: 'pending',
    createdAt: '2024-01-14T09:00:00Z',
  },
  {
    id: '3',
    title: 'API Documentation',
    category: 'Documentation',
    status: 'active',
    createdAt: '2024-01-13T14:00:00Z',
  },
  {
    id: '4',
    title: 'Legacy System',
    category: 'Development',
    status: 'archived',
    createdAt: '2023-12-01T08:00:00Z',
  },
];

describe('FilterableList', () => {
  // ===== Rendering Tests =====

  test('renders all items', () => {
    render(<FilterableList items={sampleItems} />);

    expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    expect(screen.getByText('Design Review')).toBeInTheDocument();
    expect(screen.getByText('API Documentation')).toBeInTheDocument();
    expect(screen.getByText('Legacy System')).toBeInTheDocument();
  });

  test('displays correct item count', () => {
    render(<FilterableList items={sampleItems} />);

    expect(screen.getByText('Showing 4 of 4 items')).toBeInTheDocument();
  });

  test('renders loading state', () => {
    render(<FilterableList items={sampleItems} loading={true} />);

    expect(screen.getByText('Loading items...')).toBeInTheDocument();
    expect(screen.queryByText('Project Alpha')).not.toBeInTheDocument();
  });

  test('renders empty state when no items match filters', async () => {
    render(<FilterableList items={sampleItems} />);

    // Search for something that doesn't exist
    const searchInput = screen.getByPlaceholderText('Search by title...');
    fireEvent.change(searchInput, { target: { value: 'nonexistent' } });

    // Wait for debounce
    await waitFor(
      () => {
        expect(screen.getByText('No items found')).toBeInTheDocument();
      },
      { timeout: 500 }
    );
  });

  // ===== Search/Filter Tests =====

  test('filters items by search query', async () => {
    render(<FilterableList items={sampleItems} />);

    const searchInput = screen.getByPlaceholderText('Search by title...');
    fireEvent.change(searchInput, { target: { value: 'Alpha' } });

    // Wait for debounce
    await waitFor(
      () => {
        expect(screen.getByText('Project Alpha')).toBeInTheDocument();
        expect(screen.queryByText('Design Review')).not.toBeInTheDocument();
      },
      { timeout: 500 }
    );
  });

  test('filters items by category', () => {
    render(<FilterableList items={sampleItems} />);

    const categorySelect = screen.getByLabelText('Category');
    fireEvent.change(categorySelect, { target: { value: 'Development' } });

    expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    expect(screen.getByText('Legacy System')).toBeInTheDocument();
    expect(screen.queryByText('Design Review')).not.toBeInTheDocument();
  });

  test('filters items by status', () => {
    render(<FilterableList items={sampleItems} />);

    // Get all checkboxes and click pending and archived
    const checkboxes = screen.getAllByRole('checkbox');
    const pendingCheckbox = checkboxes[1]; // pending is second
    const archivedCheckbox = checkboxes[2]; // archived is third

    fireEvent.click(pendingCheckbox);
    fireEvent.click(archivedCheckbox);

    // Only active items should be visible
    expect(screen.getByText('Project Alpha')).toBeInTheDocument();
    expect(screen.getByText('API Documentation')).toBeInTheDocument();
    expect(screen.queryByText('Design Review')).not.toBeInTheDocument();
    expect(screen.queryByText('Legacy System')).not.toBeInTheDocument();
  });

  // ===== Sort Tests =====

  test('sorts items by title A-Z', () => {
    render(<FilterableList items={sampleItems} />);

    const sortSelect = screen.getByLabelText('Sort By');
    fireEvent.change(sortSelect, { target: { value: 'title-asc' } });

    const items = screen.getAllByRole('button');
    expect(items[0]).toHaveTextContent('API Documentation');
  });

  test('sorts items by title Z-A', () => {
    render(<FilterableList items={sampleItems} />);

    const sortSelect = screen.getByLabelText('Sort By');
    fireEvent.change(sortSelect, { target: { value: 'title-desc' } });

    const items = screen.getAllByRole('button');
    expect(items[0]).toHaveTextContent('Project Alpha');
  });

  // ===== Click Handler Tests =====

  test('calls onItemClick when item is clicked', () => {
    const handleClick = vi.fn();
    render(<FilterableList items={sampleItems} onItemClick={handleClick} />);

    const projectAlpha = screen.getByText('Project Alpha').closest('[role="button"]');
    fireEvent.click(projectAlpha!);

    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(sampleItems[0]);
  });
});
