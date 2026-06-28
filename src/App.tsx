import { useState } from 'react';
import { Layout } from './components/Layout';
import { TimeTracker } from './components/TimeTracker/TimeTracker';
import { TodaySummary } from './components/Dashboard/TodaySummary';
import { WeekSummary } from './components/Dashboard/WeekSummary';
import { GoalSettingsPage } from './components/Settings/GoalSettingsPage';
import { GoalVisualization } from './components/Charts/GoalVisualization';
import type { TabId } from './components/Layout/BottomNav';

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');

  const renderContent = () => {
    switch (activeTab) {
      case 'today':
        return (
          <div className="space-y-6">
            <TimeTracker />
            <TodaySummary />
          </div>
        );
      case 'week':
        return <WeekSummary />;
      case 'goals-settings':
        return <GoalSettingsPage />;
      case 'charts':
        return <GoalVisualization />;
      default:
        return (
          <div className="space-y-6">
            <TimeTracker />
            <TodaySummary />
          </div>
        );
    }
  };

  return (
    <Layout headerTitle="LifeBalance" activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
}

export default App;
