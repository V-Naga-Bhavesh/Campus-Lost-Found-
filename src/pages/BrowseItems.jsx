import { useState, useMemo } from 'react';
import { PackageSearch, RotateCcw, X } from 'lucide-react';
import { CATEGORIES } from '../data/sampleItems';
import { getItems } from '../services/storage';
import SearchBar from '../components/SearchBar';
import ItemCard from '../components/ItemCard';

const CAMPUS_LOCATIONS = [
  { label: 'Library', keywords: ['library'] },
  { label: 'Canteen', keywords: ['canteen', 'cafeteria', 'food court', 'mess'] },
  { label: 'Labs', keywords: ['lab', 'labs', 'laboratory'] },
  { label: 'Auditorium', keywords: ['auditorium', 'seminar hall', 'hall'] },
  { label: 'Classrooms', keywords: ['classroom', 'room', 'lecture', 'block'] },
  { label: 'Hostel', keywords: ['hostel', 'dorm'] },
];

export default function BrowseItems() {
  const [items] = useState(() => getItems());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const activeLocationObj = CAMPUS_LOCATIONS.find(
      (loc) => loc.label === selectedLocation
    );

    return items.filter((item) => {
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query);

      const matchesCategory =
        selectedCategory === 'All' || item.category === selectedCategory;

      const matchesLocation =
        selectedLocation === 'All' ||
        (activeLocationObj &&
          activeLocationObj.keywords.some((kw) =>
            item.location.toLowerCase().includes(kw)
          ));

      const matchesStatus =
        statusFilter === 'all' || item.status === statusFilter;

      return matchesQuery && matchesCategory && matchesLocation && matchesStatus;
    });
  }, [items, searchQuery, selectedCategory, selectedLocation, statusFilter]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLocation !== 'All' ||
    statusFilter !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setStatusFilter('all');
  };

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>Browse Lost &amp; Found Items</h1>
        <p>Search reported belongings across campus or filter by category, location, and status.</p>
      </div>

      <div className="filters-bar">
        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="filter-controls">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            aria-label="Filter by campus location"
          >
            <option value="All">All Locations</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc.label} value={loc.label}>
                {loc.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="all">All Statuses</option>
            <option value="lost">Lost Only</option>
            <option value="found">Found Only</option>
          </select>

          {selectedLocation !== 'All' && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedLocation('All')}
            >
              <X size={15} />
              Clear Location
            </button>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleResetFilters}
            >
              <RotateCcw size={15} />
              Reset All
            </button>
          )}
        </div>
      </div>

      <p className="results-count">
        Showing <strong>{filteredItems.length}</strong> of <strong>{items.length}</strong> items
        {selectedLocation !== 'All' && (
          <>
            {' '}in <strong>{selectedLocation}</strong>
          </>
        )}
      </p>

      {filteredItems.length > 0 ? (
        <div className="items-grid">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <PackageSearch size={48} />
          <h2>No matching items found</h2>
          <p>
            Try adjusting your search keywords or clearing your active category, location, and
            status filters.
          </p>
          <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
            Reset All Filters
          </button>
        </div>
      )}
    </section>
  );
}