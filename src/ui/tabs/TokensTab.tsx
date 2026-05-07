import React from 'react';
import { useStore } from '../../state/store';
import { TokenTree } from '../components/TokenTree';
import { DCButton } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';
import type { SourceType } from '../../state/types';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalM,
  },
  filterRow: {
    display: 'flex',
    gap: tokens.spacingHorizontalXS,
    flexWrap: 'wrap',
  },
  filterPill: {
    fontSize: tokens.fontSizeBase200,
    padding: `${tokens.spacingVerticalXXS} ${tokens.spacingHorizontalS}`,
    borderRadius: tokens.borderRadiusCircular,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    backgroundColor: tokens.colorNeutralBackground1,
    cursor: 'pointer',
    ':hover': {
      backgroundColor: tokens.colorNeutralBackground1Hover,
    },
  },
  filterPillActive: {
    backgroundColor: tokens.colorBrandBackground,
    color: tokens.colorNeutralForegroundOnBrand,
    border: `1px solid ${tokens.colorBrandBackground}`,
    ':hover': {
      backgroundColor: tokens.colorBrandBackgroundHover,
    },
  },
  actions: {
    display: 'flex',
    gap: tokens.spacingHorizontalS,
    borderTop: `1px solid ${tokens.colorNeutralStroke2}`,
    paddingTop: tokens.spacingVerticalM,
  },
});

const FILTER_OPTIONS: Array<{ value: SourceType | 'all'; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'live-page', label: 'Page' },
  { value: 'url', label: 'URL' },
  { value: 'figma', label: 'Figma' },
  { value: 'css', label: 'CSS' },
  { value: 'image', label: 'Image' },
  { value: 'document', label: 'Doc' },
];

export const TokensTab: React.FC = () => {
  const styles = useStyles();
  const tokenState = useStore((s) => s.tokens);
  const tokenFilter = useStore((s) => s.advanced.tokenFilter);
  const setTokenFilter = useStore((s) => s.setTokenFilter);

  return (
    <div className={styles.container}>
      {/* Filter pills */}
      <div className={styles.filterRow}>
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={`${styles.filterPill} ${tokenFilter === opt.value ? styles.filterPillActive : ''}`}
            onClick={() => setTokenFilter(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Token tree */}
      <TokenTree tokens={tokenState} filter={tokenFilter} />

      {/* Action footer */}
      <div className={styles.actions}>
        <DCButton
          appearance="primary"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('design-md:export'));
          }}
        >
          Export DESIGN.md
        </DCButton>
        <DCButton
          appearance="secondary"
          onClick={() => {
            window.dispatchEvent(new CustomEvent('design-md:copy-tokens'));
          }}
        >
          Copy
        </DCButton>
      </div>
    </div>
  );
};
