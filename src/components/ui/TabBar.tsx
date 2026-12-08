import React from 'react';

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabBarProps {
  tabs: Tab[];
  activeId: string;
  onChange: (id: string) => void;
}

const TabBar: React.FC<TabBarProps> = ({ tabs, activeId, onChange }) => {
  return (
    <div className="md-connected-group w-full">
      {tabs.map(tab => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            data-selected={active}
            onClick={() => onChange(tab.id)}
            className={`
              md-connected-item flex-1 h-10 px-3 text-sm font-medium
              flex items-center justify-center gap-2
              ${active
                ? 'bg-[var(--md-primary)] text-[var(--md-on-primary)]'
                : 'bg-[var(--md-surface-container-highest)] text-[var(--md-on-surface-variant)] hover:brightness-95'
              }
            `}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default TabBar;
