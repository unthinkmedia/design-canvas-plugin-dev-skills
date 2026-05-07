import React from 'react';
import { useStore } from '../state/store';
import { ColorSwatch } from './components/ColorSwatch';
import { DCButton } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
    padding: tokens.spacingHorizontalL,
    height: '100%',
    overflowY: 'auto',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
  },
  checkmark: {
    color: tokens.colorPaletteGreenForeground1,
    fontSize: tokens.fontSizeBase500,
  },
  title: {
    fontSize: tokens.fontSizeBase400,
    fontWeight: tokens.fontWeightSemibold,
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalS,
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: tokens.spacingHorizontalS,
    fontSize: tokens.fontSizeBase300,
    fontWeight: tokens.fontWeightSemibold,
  },
  sectionCount: {
    color: tokens.colorNeutralForeground3,
    fontWeight: tokens.fontWeightRegular,
  },
  colorGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: tokens.spacingHorizontalXS,
  },
  typeEntry: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    fontSize: tokens.fontSizeBase200,
  },
  typeName: {
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
  typeValue: {
    color: tokens.colorNeutralForeground3,
  },
  scaleRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    flexWrap: 'wrap',
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground2,
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    marginTop: 'auto',
    paddingTop: tokens.spacingVerticalL,
  },
});

export const Results: React.FC = () => {
  const styles = useStyles();
  const tokenState = useStore((s) => s.tokens);
  const setMode = useStore((s) => s.setMode);

  const colorCount = Object.keys(tokenState.colors).length;
  const typeCount = Object.keys(tokenState.typography).length;
  const spacingCount = Object.keys(tokenState.spacing).length;
  const radiiCount = Object.keys(tokenState.rounded).length;
  const totalCount = colorCount + typeCount + spacingCount + radiiCount + Object.keys(tokenState.components).length;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.checkmark}>✓</span>
        <span className={styles.title}>{totalCount} tokens extracted</span>
      </div>

      {/* Colors */}
      {colorCount > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>
            Colors <span className={styles.sectionCount}>{colorCount}</span>
          </div>
          <div className={styles.colorGrid}>
            {Object.entries(tokenState.colors).slice(0, 10).map(([name, entry]) => (
              <ColorSwatch
                key={name}
                name={name}
                color={typeof entry.value === 'string' ? entry.value : '#000'}
              />
            ))}
            {colorCount > 10 && (
              <span style={{ fontSize: tokens.fontSizeBase200, color: tokens.colorNeutralForeground3, alignSelf: 'center' }}>
                +{colorCount - 10} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Typography */}
      {typeCount > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>
            Typography <span className={styles.sectionCount}>{typeCount}</span>
          </div>
          {Object.entries(tokenState.typography).slice(0, 5).map(([name, entry]) => {
            const val = entry.value as { fontFamily?: string; fontSize?: string; fontWeight?: number };
            return (
              <div key={name} className={styles.typeEntry}>
                <span className={styles.typeName}>{name}</span>
                <span className={styles.typeValue}>
                  {val.fontFamily} {val.fontSize}/{val.fontWeight ?? 400}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Spacing */}
      {spacingCount > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Spacing</div>
          <div className={styles.scaleRow}>
            {Object.values(tokenState.spacing).map((entry, i) => (
              <span key={i}>{typeof entry.value === 'string' ? entry.value : String(entry.value)}</span>
            ))}
          </div>
        </div>
      )}

      {/* Radii */}
      {radiiCount > 0 && (
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Radii</div>
          <div className={styles.scaleRow}>
            {Object.entries(tokenState.rounded).map(([name, entry]) => (
              <span key={name}>{typeof entry.value === 'string' ? entry.value : String(entry.value)}</span>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className={styles.actions}>
        <DCButton
          appearance="primary"
          onClick={() => {
            const event = new CustomEvent('design-md:export');
            window.dispatchEvent(event);
          }}
        >
          Write DESIGN.md ✓
        </DCButton>
        <DCButton appearance="secondary" onClick={() => setMode('advanced')}>
          Refine →
        </DCButton>
        <DCButton
          appearance="subtle"
          onClick={() => {
            useStore.getState().reset();
          }}
        >
          ↻
        </DCButton>
      </div>
    </div>
  );
};
