import React from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import type { ProvenanceEntry } from '../../state/types';
import { DCButton } from '@design-canvas/ui';

const useStyles = makeStyles({
  banner: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
    padding: tokens.spacingVerticalM,
    borderRadius: tokens.borderRadiusMedium,
    border: `1px solid ${tokens.colorPaletteYellowBorder2}`,
    backgroundColor: tokens.colorPaletteYellowBackground2,
  },
  title: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalXS,
  },
  comparison: {
    display: 'flex',
    gap: tokens.spacingHorizontalM,
  },
  option: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
    padding: tokens.spacingVerticalS,
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    cursor: 'pointer',
    ':hover': {
      border: `1px solid ${tokens.colorBrandStroke1}`,
    },
  },
  sourceLabel: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
  value: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    fontFamily: tokens.fontFamilyMonospace,
  },
});

interface ConflictBannerProps {
  tokenKey: string;
  group: string;
  entries: ProvenanceEntry[];
  onResolve: (value: string) => void;
}

export const ConflictBanner: React.FC<ConflictBannerProps> = ({
  tokenKey,
  group,
  entries,
  onResolve,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.banner}>
      <div className={styles.title}>
        <span>⚠️</span>
        <span>Conflict: {group}.{tokenKey}</span>
      </div>
      <div className={styles.comparison}>
        {entries.map((entry, i) => (
          <div
            key={i}
            className={styles.option}
            onClick={() => onResolve(String(entry.value))}
            role="button"
            tabIndex={0}
            aria-label={`Choose value from ${entry.sourceId}: ${entry.value}`}
          >
            <span className={styles.sourceLabel}>{entry.sourceId}</span>
            <span className={styles.value}>
              {typeof entry.value === 'string' ? entry.value : JSON.stringify(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
