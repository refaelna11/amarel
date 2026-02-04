/**
 * App Component - Demo for FilterableList
 */

import React, { useState } from 'react';
import { FilterableList, Item } from './components';
import './App.css';

// Sample data for testing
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
  {
    id: '5',
    title: 'User Research',
    category: 'Design',
    status: 'pending',
    createdAt: '2024-01-10T11:00:00Z',
  },
  {
    id: '6',
    title: 'Database Migration',
    category: 'Development',
    status: 'active',
    createdAt: '2024-01-12T16:00:00Z',
  },
  {
    id: '7',
    title: 'Brand Guidelines',
    category: 'Design',
    status: 'archived',
    createdAt: '2023-11-20T10:00:00Z',
  },
  {
    id: '8',
    title: 'Technical Specs',
    category: 'Documentation',
    status: 'pending',
    createdAt: '2024-01-08T13:00:00Z',
  },
];

function App() {
  const [isLoading, setIsLoading] = useState(false);

  const handleItemClick = (item: Item) => {
    console.log('Clicked:', item.id, item.title);
    alert(`Clicked: ${item.title}`);
  };

  const toggleLoading = () => {
    setIsLoading(!isLoading);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>Filterable List Demo</h1>
        <button onClick={toggleLoading} className="toggle-loading-btn">
          {isLoading ? 'Show Items' : 'Show Loading'}
        </button>
      </header>
      <main>
        <FilterableList
          items={sampleItems}
          loading={isLoading}
          onItemClick={handleItemClick}
        />
      </main>
    </div>
  );
}

export default App;
