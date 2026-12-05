'use client';

import type { Service, ServiceCategory } from '@/lib/types';

export function ServiceAssignmentFields({
  categories,
  services,
  selectedIds,
  onChange
}: {
  categories: ServiceCategory[];
  services: Service[];
  selectedIds: string[];
  onChange: (ids: string[]) => void;
}) {
  const activeServices = services.filter(s => s.active);
  const categoryNames = categories.map(c => c.name);
  const orphanCategories = [...new Set(activeServices.map(s => s.category))]
    .filter(name => !categoryNames.includes(name))
    .sort();
  const groups = [...categoryNames, ...orphanCategories];

  const toggleService = (id: string) => {
    onChange(selectedIds.includes(id)
      ? selectedIds.filter(x => x !== id)
      : [...selectedIds, id]);
  };

  const toggleCategory = (name: string) => {
    const ids = activeServices.filter(s => s.category === name).map(s => s.id);
    if (!ids.length) return;
    const allSelected = ids.every(id => selectedIds.includes(id));
    onChange(allSelected
      ? selectedIds.filter(id => !ids.includes(id))
      : [...new Set([...selectedIds, ...ids])]);
  };

  if (!groups.length) {
    return <p className="sa-empty-note">Add categories and services first, then assign them here.</p>;
  }

  return <div className="sa-assign">
    <div className="sa-field full">
      <label>Categories</label>
      <div className="sa-check-grid">
        {groups.map(name => {
          const ids = activeServices.filter(s => s.category === name).map(s => s.id);
          const selectedCount = ids.filter(id => selectedIds.includes(id)).length;
          const allSelected = ids.length > 0 && selectedCount === ids.length;
          return <label key={name} className="sa-check">
            <input
              type="checkbox"
              checked={allSelected}
              disabled={!ids.length}
              onChange={() => toggleCategory(name)}
            />
            <span>
              <b>{name}</b>
              <small>{ids.length ? `${selectedCount}/${ids.length} services` : 'No services yet'}</small>
            </span>
          </label>;
        })}
      </div>
    </div>

    <div className="sa-field full">
      <label>Services</label>
      <div className="sa-assign-services">
        {groups.map(name => {
          const items = activeServices.filter(s => s.category === name);
          if (!items.length) return null;
          return <div key={name} className="sa-assign-group">
            <div className="sa-assign-group-title">{name}</div>
            <div className="sa-check-grid">
              {items.map(s => <label key={s.id} className="sa-check">
                <input
                  type="checkbox"
                  checked={selectedIds.includes(s.id)}
                  onChange={() => toggleService(s.id)}
                />
                <span>
                  <b>{s.name}</b>
                  <small>{s.duration} min</small>
                </span>
              </label>)}
            </div>
          </div>;
        })}
      </div>
    </div>
  </div>;
}
