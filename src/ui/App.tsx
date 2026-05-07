import React from 'react';
import { useStore } from '../state/store';
import { QuickStart } from './QuickStart';
import { Results } from './Results';
import { AdvancedMode } from './tabs/AdvancedMode';
import { DCProvider } from '@design-canvas/ui';
import { lightTheme, darkTheme } from '@design-canvas/ui/theme';
import { makeStyles } from '@fluentui/react-components';

const useStyles = makeStyles({
  root: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
  },
});

export const App: React.FC = () => {
  const styles = useStyles();
  const mode = useStore((s) => s.mode);
  const quickStartStatus = useStore((s) => s.quickStart.status);
  const isDark = useStore((s) => s.isDark);

  return (
    <DCProvider theme={isDark ? darkTheme : lightTheme}>
      <div className={styles.root}>
        {mode === 'quick-start' && quickStartStatus !== 'done' && <QuickStart />}
        {mode === 'quick-start' && quickStartStatus === 'done' && <Results />}
        {mode === 'advanced' && <AdvancedMode />}
      </div>
    </DCProvider>
  );
};
