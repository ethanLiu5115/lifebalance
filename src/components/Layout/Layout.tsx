import React from 'react';
import { Header } from './Header';
import { BottomNav, TabId } from './BottomNav';

interface LayoutProps {
  children: React.ReactNode;
  activeTab?: TabId;
  onTabChange?: (tab: TabId) => void;
  headerTitle?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  hideHeader?: boolean;
  hideBottomNav?: boolean;
  className?: string;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab = 'today',
  onTabChange,
  headerTitle,
  headerLeft,
  headerRight,
  hideHeader = false,
  hideBottomNav = false,
  className = '',
}) => {
  return (
    <div className={`min-h-screen bg-gray-50 flex flex-col ${className}`}>
      {/* Header */}
      {!hideHeader && (
        <Header title={headerTitle} leftAction={headerLeft} rightAction={headerRight} />
      )}

      {/* Main Content */}
      <main className="flex-1 pb-20 pt-0">
        <div className="max-w-7xl mx-auto px-4 py-4">{children}</div>
      </main>

      {/* Bottom Navigation */}
      {!hideBottomNav && <BottomNav activeTab={activeTab} onTabChange={onTabChange} />}
    </div>
  );
};
