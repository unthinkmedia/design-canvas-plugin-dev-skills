declare module '@design-canvas/ui' {
  import type { FC, PropsWithChildren, ReactNode } from 'react';

  export const DCProvider: FC<PropsWithChildren<{ theme?: Record<string, unknown> }>>;
  export const DCButton: FC<{
    appearance?: 'primary' | 'secondary' | 'subtle' | 'transparent' | 'outline';
    size?: 'small' | 'medium' | 'large';
    disabled?: boolean;
    onClick?: () => void;
    children?: ReactNode;
    style?: React.CSSProperties;
  }>;
  export const DCInput: FC<{
    value?: string;
    placeholder?: string;
    onChange?: (event: unknown, data: { value: string }) => void;
    onKeyDown?: (event: React.KeyboardEvent) => void;
    style?: React.CSSProperties;
  }>;
  export const DCSelect: FC<{
    value?: string;
    onChange?: (event: unknown, data: { value: string }) => void;
    children?: ReactNode;
  }>;
  export const DCCheckbox: FC<{
    checked?: boolean;
    onChange?: (event: unknown, data: { checked: boolean | 'mixed' }) => void;
    label?: string;
  }>;
  export const DCSwitch: FC<{
    checked?: boolean;
    onChange?: () => void;
    label?: string;
  }>;
  export const DCSpinner: FC<{
    size?: 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large' | 'huge';
    label?: string;
  }>;
  export const DCTabList: FC<{
    selectedValue?: string;
    onTabSelect?: (event: unknown, data: { value: string }) => void;
    children?: ReactNode;
  }>;
  export const DCTab: FC<{
    value: string;
    children?: ReactNode;
  }>;
  export const DCBadge: FC<{
    appearance?: 'filled' | 'outline' | 'ghost' | 'tint';
    color?: 'brand' | 'danger' | 'important' | 'informative' | 'severe' | 'subtle' | 'success' | 'warning';
    size?: 'tiny' | 'extra-small' | 'small' | 'medium' | 'large' | 'extra-large';
    children?: ReactNode;
  }>;
  export const DCTooltip: FC<{
    content?: string;
    relationship?: 'label' | 'description';
    children?: ReactNode;
  }>;
}

declare module '@design-canvas/ui/theme' {
  export const lightTheme: Record<string, unknown>;
  export const darkTheme: Record<string, unknown>;
}
