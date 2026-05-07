import React from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import type { Source } from '../../state/types';
import { DCBadge, DCSpinner } from '@design-canvas/ui';

const useStyles = makeStyles({
  card: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
  },
  info: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    overflow: 'hidden',
  },
  label: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  type: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  error: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorPaletteRedForeground1,
  },
});

interface SourceCardProps {
  source: Source;
  onRemove?: () => void;
}

export const SourceCard: React.FC<SourceCardProps> = ({ source, onRemove }) => {
  const styles = useStyles();

  return (
    <div className={styles.card}>
      <StatusIndicator status={source.status} />
      <div className={styles.info}>
        <span className={styles.label}>{source.label}</span>
        <span className={styles.type}>{source.type}</span>
        {source.error && <span className={styles.error}>{source.error}</span>}
      </div>
      {onRemove && (
        <button
          onClick={onRemove}
          aria-label={`Remove ${source.label}`}
          style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '14px' }}
        >
          ×
        </button>
      )}
    </div>
  );
};

const StatusIndicator: React.FC<{ status: Source['status'] }> = ({ status }) => {
  switch (status) {
    case 'pending':
      return <DCBadge appearance="outline" color="informative" size="small">pending</DCBadge>;
    case 'extracting':
      return <DCSpinner size="tiny" />;
    case 'ready':
      return <DCBadge appearance="filled" color="success" size="small">ready</DCBadge>;
    case 'error':
      return <DCBadge appearance="filled" color="danger" size="small">error</DCBadge>;
  }
};
