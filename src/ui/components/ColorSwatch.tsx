import React from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import { DCTooltip } from '@design-canvas/ui';

const useStyles = makeStyles({
  swatch: {
    width: '40px',
    height: '40px',
    borderRadius: tokens.borderRadiusSmall,
    border: `1px solid ${tokens.colorNeutralStroke2}`,
    cursor: 'pointer',
    position: 'relative',
    transition: 'transform 0.1s ease',
    ':hover': {
      transform: 'scale(1.1)',
    },
  },
});

interface ColorSwatchProps {
  name: string;
  color: string;
  onClick?: () => void;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({ name, color, onClick }) => {
  const styles = useStyles();

  return (
    <DCTooltip content={`${name}: ${color}`} relationship="label">
      <div
        className={styles.swatch}
        style={{ backgroundColor: color }}
        onClick={onClick}
        role="button"
        tabIndex={0}
        aria-label={`${name}: ${color}`}
      />
    </DCTooltip>
  );
};
