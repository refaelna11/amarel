/**
 * FilterBar Component
 * Provides search and filter controls for the list.
 */

import React, { useCallback } from 'react';
import { Item, SortOption, FilterState } from './types';
import './FilterBar.css';

interface FilterBarProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  categories: string[];
  allStatuses: Item['status'][];
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFiltersChange,
  categories,
  allStatuses,
}) => {
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onFiltersChange({
        ...filters,
        searchQuery: e.target.value,
      });
    },
    [filters, onFiltersChange]
  );

  const handleCategoryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFiltersChange({
        ...filters,
        selectedCategory: e.target.value,
      });
    },
    [filters, onFiltersChange]
  );

  const handleStatusToggle = useCallback(
    (status: Item['status']) => {
      const newStatuses = new Set(filters.selectedStatuses);
      if (newStatuses.has(status)) {
        newStatuses.delete(status);
      } else {
        newStatuses.add(status);
      }
      onFiltersChange({
        ...filters,
        selectedStatuses: newStatuses,
      });
    },
    [filters, onFiltersChange]
  );

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFiltersChange({
        ...filters,
        sortOption: e.target.value as SortOption,
      });
    },
    [filters, onFiltersChange]
  );

  return (
    <div className="filter-bar">
      <div className="filter-row">
        {/* Search Box */}
        <div className="filter-group">
          <label htmlFor="search" className="filter-label">
            Search
          </label>
          <input
            type="text"
            id="search"
            className="filter-input"
            placeholder="Search by title..."
            value={filters.searchQuery}
            onChange={handleSearchChange}
          />
        </div>

        {/* Category Filter */}
        <div className="filter-group">
          <label htmlFor="category" className="filter-label">
            Category
          </label>
          <select
            id="category"
            className="filter-select"
            value={filters.selectedCategory}
            onChange={handleCategoryChange}
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        {/* Sort Options */}
        <div className="filter-group">
          <label htmlFor="sort" className="filter-label">
            Sort By
          </label>
          <select
            id="sort"
            className="filter-select"
            value={filters.sortOption}
            onChange={handleSortChange}
          >
            <option value="title-asc">Title (A-Z)</option>
            <option value="title-desc">Title (Z-A)</option>
            <option value="date-newest">Date (Newest)</option>
            <option value="date-oldest">Date (Oldest)</option>
          </select>
        </div>
      </div>

      {/* Status Filters */}
      <div className="filter-row">
        <div className="filter-group status-filters">
          <span className="filter-label">Status</span>
          <div className="status-checkboxes">
            {allStatuses.map((status) => (
              <label key={status} className="status-checkbox-label">
                <input
                  type="checkbox"
                  checked={filters.selectedStatuses.has(status)}
                  onChange={() => handleStatusToggle(status)}
                />
                <span className={`status-checkbox-text status-${status}`}>
                  {status}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
