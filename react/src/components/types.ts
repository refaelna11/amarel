/**
 * Shared types for the FilterableList component
 */

export interface Item {
  id: string;
  title: string;
  category: string;
  status: 'active' | 'pending' | 'archived';
  createdAt: string; // ISO date string
}

export interface FilterableListProps {
  items: Item[];
  loading?: boolean;
  onItemClick?: (item: Item) => void;
}

export type SortOption = 'title-asc' | 'title-desc' | 'date-newest' | 'date-oldest';

export interface FilterState {
  searchQuery: string;
  selectedCategory: string;
  selectedStatuses: Set<Item['status']>;
  sortOption: SortOption;
}
