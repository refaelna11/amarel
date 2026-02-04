/**
 * FilterableList Component
 * Main component that displays a filterable, sortable list of items.
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Item, FilterableListProps, FilterState, SortOption } from './types';
import { FilterBar } from './FilterBar';
import { ItemCard } from './ItemCard';
import './FilterableList.css';

const ALL_STATUSES: Item['status'][] = ['active', 'pending', 'archived'];

// Debounce helper
const useDebounce = <T,>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
};

export const FilterableList: React.FC<FilterableListProps> = ({
  items,
  loading = false,
  onItemClick,
}) => {
  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    selectedCategory: '',
    selectedStatuses: new Set<Item['status']>(ALL_STATUSES),
    sortOption: 'date-newest' as SortOption,
  });

  // Debounced search query (bonus)
  const debouncedSearchQuery = useDebounce(filters.searchQuery, 300);

  // Extract unique categories from items
  const categories = useMemo(() => {
    const uniqueCategories = new Set(items.map((item) => item.category));
    return Array.from(uniqueCategories).sort();
  }, [items]);

  // Filter and sort items
  const filteredItems = useMemo(() => {
    let result = [...items];

    // Filter by search query (case-insensitive)
    if (debouncedSearchQuery) {
      const query = debouncedSearchQuery.toLowerCase();
      result = result.filter((item) =>
        item.title.toLowerCase().includes(query)
      );
    }

    // Filter by category
    if (filters.selectedCategory) {
      result = result.filter(
        (item) => item.category === filters.selectedCategory
      );
    }

    // Filter by status
    if (filters.selectedStatuses.size > 0) {
      result = result.filter((item) =>
        filters.selectedStatuses.has(item.status)
      );
    }

    // Sort items
    result.sort((a, b) => {
      switch (filters.sortOption) {
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'date-newest':
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case 'date-oldest':
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        default:
          return 0;
      }
    });

    return result;
  }, [items, debouncedSearchQuery, filters.selectedCategory, filters.selectedStatuses, filters.sortOption]);

  // Handle filter changes
  const handleFiltersChange = useCallback((newFilters: FilterState) => {
    setFilters(newFilters);
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="filterable-list">
        <div className="loading-container">
          <div className="loading-spinner" aria-label="Loading"></div>
          <p className="loading-text">Loading items...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="filterable-list">
      <FilterBar
        filters={filters}
        onFiltersChange={handleFiltersChange}
        categories={categories}
        allStatuses={ALL_STATUSES}
      />

      {/* Item count */}
      <div className="item-count">
        Showing {filteredItems.length} of {items.length} items
      </div>

      {/* Items grid or empty state */}
      {filteredItems.length > 0 ? (
        <div className="items-grid">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} onClick={onItemClick} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📭</div>
          <h3 className="empty-title">No items found</h3>
          <p className="empty-message">
            Try adjusting your filters or search query.
          </p>
        </div>
      )}
    </div>
  );
};

export default FilterableList;
