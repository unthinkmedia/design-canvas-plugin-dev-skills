import React from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import type { TokenEntry } from '../../state/types';
import { DCBadge } from '@design-canvas/ui';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  group: {
    marginBottom: tokens.spacingVerticalM,
  },
  groupTitle: {
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
    marginBottom: tokens.spacingVerticalXS,
    textTransform: 'capitalize',
  },
  row: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    padding: `${tokens.spacingVerticalXS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusSmall,
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  key: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    minWidth: '100px',
    color: tokens.colorNeutralForeground1,
  },
  value: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
    flex: 1,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  colorDot: {
    width: '14px',
    height: '14px',
    borderRadius: '50%',
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    flexShrink: 0,
  },
});

interface TokenTreeProps {
  tokens: Record<string, Record<string, TokenEntry>>;
  filter?: string;
}

export const TokenTree: React.FC<TokenTreeProps> = ({ tokens: tokenGroups, filter }) => {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      {Object.entries(tokenGroups).map(([group, entries]) => {
        const filteredEntries = Object.entries(entries).filter(([key]) => {
          if (!filter || filter === 'all') return true;
          // Filter by source type
          return entries[key]?.provenance.some(
            (p) => p.sourceId.includes(filter),
          );
        });

        if (filteredEntries.length === 0) return null;

        return (
          <div key={group} className={styles.group}>
            <div className={styles.groupTitle}>
              {group} ({filteredEntries.length})
            </div>
            {filteredEntries.map(([key, entry]) => (
              <TokenRow
                key={key}
                name={key}
                entry={entry}
                group={group}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};

const TokenRow: React.FC<{ name: string; entry: TokenEntry; group: string }> = ({
  name,
  entry,
  group,
}) => {
  const styles = useStyles();
  const displayValue = formatTokenValue(entry.value);
  const isColor = group === 'colors' && typeof entry.value === 'string';

  return (
    <div className={styles.row}>
      {isColor && (
        <div
          className={styles.colorDot}
          style={{ backgroundColor: entry.value as string }}
        />
      )}
      <span className={styles.key}>{name}</span>
      <span className={styles.value}>{displayValue}</span>
      {entry.conflict && (
        <DCBadge appearance="filled" color="warning" size="small">
          ⚠️
        </DCBadge>
      )}
    </div>
  );
};

function formatTokenValue(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (typeof value === 'object' && value) {
    const obj = value as Record<string, unknown>;
    if (obj.fontFamily) {
      return `${obj.fontFamily} ${obj.fontSize ?? ''}/${obj.fontWeight ?? ''}`.trim();
    }
    return JSON.stringify(value);
  }
  return String(value);
}
