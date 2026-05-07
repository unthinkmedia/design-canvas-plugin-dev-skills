import React from 'react';
import { useStore } from '../../state/store';
import { DCTabList, DCTab } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';
import { SourcesTab } from './SourcesTab';
import { TokensTab } from './TokensTab';
import { LivePreviewTab } from './LivePreviewTab';
import { SettingsTab } from './SettingsTab';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
  tabBar: {
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    padding: `0 ${tokens.spacingHorizontalS}`,
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: tokens.spacingHorizontalM,
  },
});

export const AdvancedMode: React.FC = () => {
  const styles = useStyles();
  const activeTab = useStore((s) => s.advanced.activeTab);
  const setActiveTab = useStore((s) => s.setActiveTab);

  return (
    <div className={styles.container}>
      <div className={styles.tabBar}>
        <DCTabList
          selectedValue={activeTab}
          onTabSelect={(_, data) =>
            setActiveTab(data.value as typeof activeTab)
          }
        >
          <DCTab value="sources">Sources</DCTab>
          <DCTab value="tokens">Tokens</DCTab>
          <DCTab value="live-preview">Live Preview</DCTab>
          <DCTab value="settings">Settings</DCTab>
        </DCTabList>
      </div>
      <div className={styles.content}>
        {activeTab === 'sources' && <SourcesTab />}
        {activeTab === 'tokens' && <TokensTab />}
        {activeTab === 'live-preview' && <LivePreviewTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
};
