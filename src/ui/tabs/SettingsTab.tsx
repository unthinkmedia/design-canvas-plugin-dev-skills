import React from 'react';
import { useStore } from '../../state/store';
import { DCInput, DCCheckbox, DCSelect } from '@design-canvas/ui';
import { makeStyles, tokens } from '@fluentui/react-components';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalL,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: tokens.spacingVerticalXS,
  },
  label: {
    fontSize: tokens.fontSizeBase200,
    fontWeight: tokens.fontWeightSemibold,
    color: tokens.colorNeutralForeground1,
  },
});

export const SettingsTab: React.FC = () => {
  const styles = useStyles();
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);

  return (
    <div className={styles.container}>
      <div className={styles.field}>
        <label className={styles.label}>Design System Name</label>
        <DCInput
          value={settings.name}
          onChange={(_, data) => updateSettings({ name: data.value })}
          placeholder="My Design System"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Description</label>
        <DCInput
          value={settings.description}
          onChange={(_, data) => updateSettings({ description: data.value })}
          placeholder="A brief description of your design system"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Output Path</label>
        <DCInput
          value={settings.outputPath}
          onChange={(_, data) => updateSettings({ outputPath: data.value })}
          placeholder="DESIGN.md"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label}>Naming Convention</label>
        <DCSelect
          value={settings.namingConvention}
          onChange={(_, data) =>
            updateSettings({ namingConvention: data.value as 'semantic' | 'scale' | 'custom' })
          }
        >
          <option value="semantic">Semantic (primary, secondary, ...)</option>
          <option value="scale">Scale (100, 200, 300, ...)</option>
          <option value="custom">Custom (keep original names)</option>
        </DCSelect>
      </div>

      <DCCheckbox
        checked={settings.includeProvenance}
        onChange={(_, data) => updateSettings({ includeProvenance: !!data.checked })}
        label="Include provenance comments in output"
      />
    </div>
  );
};
