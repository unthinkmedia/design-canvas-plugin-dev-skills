import React, { useCallback, useRef, useState } from 'react';
import { makeStyles, tokens } from '@fluentui/react-components';
import { detectFileSourceType } from '../../sources/index';

const useStyles = makeStyles({
  dropZone: {
    border: `2px dashed ${tokens.colorNeutralStroke2}`,
    borderRadius: tokens.borderRadiusMedium,
    padding: tokens.spacingVerticalXL,
    textAlign: 'center' as const,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: tokens.spacingVerticalS,
    color: tokens.colorNeutralForeground3,
    fontSize: tokens.fontSizeBase200,
  },
  dropZoneActive: {
    border: `2px dashed ${tokens.colorBrandStroke1}`,
    backgroundColor: tokens.colorBrandBackground2,
    color: tokens.colorBrandForeground1,
  },
  dropText: {
    fontWeight: tokens.fontWeightSemibold,
    fontSize: tokens.fontSizeBase300,
  },
  dropHint: {
    fontSize: tokens.fontSizeBase200,
    color: tokens.colorNeutralForeground3,
  },
});

export const DropZone: React.FC = () => {
  const styles = useStyles();
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length === 0) return;

    for (const file of files) {
      const type = detectFileSourceType(file);
      const event = new CustomEvent('design-md:file-dropped', {
        detail: { file, type },
      });
      window.dispatchEvent(event);
    }
  }, []);

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const type = detectFileSourceType(file);
      const event = new CustomEvent('design-md:file-dropped', {
        detail: { file, type },
      });
      window.dispatchEvent(event);
    }
    // Reset input so the same file can be dropped again
    e.target.value = '';
  }, []);

  return (
    <>
      <div
        className={`${styles.dropZone} ${isDragOver ? styles.dropZoneActive : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        aria-label="Drop files here or click to browse"
      >
        <span className={styles.dropText}>Drop files here</span>
        <span className={styles.dropHint}>CSS · images · PDFs · DESIGN.md</span>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".css,.scss,.sass,.less,.png,.jpg,.jpeg,.gif,.webp,.svg,.pdf,.md,.json,.yaml,.yml"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </>
  );
};
