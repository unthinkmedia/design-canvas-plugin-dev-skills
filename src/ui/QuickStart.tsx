import React, { useCallback, useState } from 'react';
import { useStore } from '../state/store';
import { DropZone } from './components/DropZone';
import { DCButton, DCInput, DCSpinner } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    padding: tokens.spacingHorizontalL,
    height: '100%',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase500,
    fontWeight: tokens.fontWeightSemibold,
  },
  inputSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  inputRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    alignItems: 'flex-end',
  },
  divider: {
    textAlign: 'center' as const,
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
    margin: `${tokens.spacingVerticalS} 0`,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
  },
  progress: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalM,
    padding: tokens.spacingVerticalXXL,
  },
  progressText: {
    fontSize: tokens.fontSizeBase300,
    color: tokens.colorNeutralForeground2,
  },
  footer: {
    marginTop: 'auto',
    display: 'flex',
    justifyContent: 'center',
  },
  footerLink: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorBrandForegroundLink,
    cursor: 'pointer',
    border: 'none',
    background: 'none',
    padding: 0,
    textDecoration: 'underline',
  },
});

export const QuickStart: React.FC = () => {
  const styles = useStyles();
  const input = useStore((s) => s.quickStart.input);
  const status = useStore((s) => s.quickStart.status);
  const progress = useStore((s) => s.quickStart.progress);
  const error = useStore((s) => s.quickStart.error);
  const setInput = useStore((s) => s.setQuickStartInput);
  const setMode = useStore((s) => s.setMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = useCallback(() => {
    if (!input.trim() || isSubmitting) return;
    setIsSubmitting(true);
    // Emit extraction event — the plugin orchestrator handles the actual extraction
    const event = new CustomEvent('design-md:start-extraction', {
      detail: { input: input.trim() },
    });
    window.dispatchEvent(event);
  }, [input, isSubmitting]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleSubmit();
    },
    [handleSubmit],
  );

  if (status === 'extracting') {
    return (
      <div className={styles.container}>
        <div className={styles.progress}>
          <DCSpinner size="medium" label="Extracting..." />
          <span className={styles.progressText}>{progress.message}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span>🎨</span>
        <span>DESIGN.md Generator</span>
      </div>

      <div className={styles.inputSection}>
        <div className={styles.inputRow}>
          <DCInput
            placeholder="Paste a URL, drop a file, or scan page"
            value={input}
            onChange={(_, data) => setInput(data.value)}
            onKeyDown={handleKeyDown}
            style={{ flex: 1 }}
          />
          <DCButton
            appearance="primary"
            disabled={!input.trim()}
            onClick={handleSubmit}
          >
            Go
          </DCButton>
        </div>

        {error && (
          <span style={{ color: tokens.colorPaletteRedForeground1, fontSize: tokens.fontSizeBase200 }}>
            {error}
          </span>
        )}
      </div>

      <div className={styles.divider}>— or —</div>

      <DropZone />

      <div className={styles.actions}>
        <DCButton appearance="secondary" onClick={() => {
          const event = new CustomEvent('design-md:scan-page');
          window.dispatchEvent(event);
        }}>
          Scan This Page
        </DCButton>
        <DCButton appearance="secondary" onClick={() => {
          const event = new CustomEvent('design-md:connect-figma');
          window.dispatchEvent(event);
        }}>
          Connect Figma
        </DCButton>
      </div>

      <div className={styles.footer}>
        <button className={styles.footerLink} onClick={() => setMode('advanced')}>
          Advanced Mode →
        </button>
      </div>
    </div>
  );
};
