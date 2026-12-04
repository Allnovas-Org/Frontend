import React from 'react';

interface TabNavigationProps {
  activeTab: 'all' | 'unread' | 'pinned' | 'archived';
  onTabChange: (tab: 'all' | 'unread' | 'pinned' | 'archived') => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread' },
    { id: 'pinned', label: 'Pinned' },
    { id: 'archived', label: 'Archived' },
  ] as const;

  return (
    <div className="flex gap-1 mx-3 p-1 bg-gray-100 rounded-xl">
      {tabs.map((tab) => (
        <button
          key={tab.id} type="button" aria-pressed={activeTab === tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`flex-1 py-2 text-xs font-medium transition-colors rounded-lg relative ${
            activeTab === tab.id
              ? 'bg-white text-[#650b83] shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {tab.label}

        </button>
      ))}
    </div>
  );
};

export default TabNavigation;
