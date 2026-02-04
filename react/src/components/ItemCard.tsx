/**
 * ItemCard Component
 * Displays a single item as a card with status badge.
 */

import React from 'react';
import { Item } from './types';
import './ItemCard.css';

interface ItemCardProps {
  item: Item;
  onClick?: (item: Item) => void;
}

/**
 * Get the CSS class for a status badge
 */
const getStatusClass = (status: Item['status']): string => {
  switch (status) {
    case 'active':
      return 'status-badge status-active';
    case 'pending':
      return 'status-badge status-pending';
    case 'archived':
      return 'status-badge status-archived';
    default:
      return 'status-badge';
  }
};

/**
 * Format a date string for display
 */
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const ItemCard: React.FC<ItemCardProps> = ({ item, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(item);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <div
      className="item-card"
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`${item.title} - ${item.status}`}
    >
      <div className="item-card-header">
        <h3 className="item-title">{item.title}</h3>
        <span className={getStatusClass(item.status)}>{item.status}</span>
      </div>
      <div className="item-card-body">
        <span className="item-category">{item.category}</span>
        <span className="item-date">{formatDate(item.createdAt)}</span>
      </div>
    </div>
  );
};

export default ItemCard;
