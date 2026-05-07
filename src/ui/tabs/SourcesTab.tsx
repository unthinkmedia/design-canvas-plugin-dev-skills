import React from 'react';
import { useStore } from '../../state/store';
import { SourceCard } from '../components/SourceCard';
import { DropZone } from '../components/DropZone';
import { DCButton } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  sourceList: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
  },
});

export const SourcesTab: React.FC = () => {
  const styles = useStyles();
  const sources = useStore((s) => s.sources);
  const removeSource = useStore((s) => s.removeSource);

  return (
    <div className={styles.container}>
      {sources.length > 0 && (
        <div className={styles.sourceList}>
          {sources.map((source) => (
            <SourceCard
              key={source.id}
              source={source}
              onRemove={() => removeSource(source.id)}
            />
          ))}
        </div>
      )}

      <DropZone />

      <div className={styles.actions}>
        <DCButton
          appearance="secondary"
          size="small"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('design-md:scan-page'));
          }}
        >
          Scan Page
        </DCButton>
        <DCButton
          appearance="secondary"
          size="small"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('design-md:connect-figma'));
          }}
        >
          Connect Figma
        </DCButton>
      </div>
    </div>
  );
};
