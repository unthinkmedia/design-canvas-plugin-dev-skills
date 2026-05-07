import React from 'react';
import { useStore } from '../../state/store';
import { DCSwitch } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  description: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  statusText: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  hint: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
    marginTop: tokens.spacingVerticalS,
  },
});

export const LivePreviewTab: React.FC = () => {
  const styles = useStyles();
  const livePreviewEnabled = useStore((s) => s.advanced.livePreviewEnabled);
  const toggleLivePreview = useStore((s) => s.toggleLivePreview);
  const tokenState = useStore((s) => s.tokens);

  const colorCount = Object.keys(tokenState.colors).length;

  return (
    <div className={styles.container}>
      <p className={styles.description}>
        Inject CSS custom properties onto the host page to preview your tokens in real-time.
      </p>

      <DCSwitch
        checked={livePreviewEnabled}
        onChange={toggleLivePreview}
        label={livePreviewEnabled ? 'Preview active' : 'Preview off'}
      />

      {livePreviewEnabled && (
        <div>
          <p className={styles.statusText}>
            Injecting {colorCount} color variables onto the page
          </p>
          <p className={styles.hint}>
            Changes to tokens will update the page instantly.
            Toggle off to remove all injected styles.
          </p>
        </div>
      )}

      {!livePreviewEnabled && (
        <p className={styles.hint}>
          Enable preview to see your tokens applied to the live page.
          This injects CSS custom properties — no permanent changes.
        </p>
      )}
    </div>
  );
};
