---
tier: primitive
version: 1
since: 2026-05-07
status: stable
---

# Export

## Placement
Footer area, left-aligned (secondary action). If no footer exists,
can appear as a subtle button in the header actions area.

## Requirements
- Button text includes the format: "Export MD", "Export JSON", "Export CSV", "Export PNG"
- Triggers a browser download — not a modal, not a new tab
- File name follows a convention: `[panel-name]-[date].[ext]` (e.g., `a11y-report-2026-05-02.json`)
- Use `appearance="subtle"` — export is a secondary action, never primary
- Include an export/download icon
- For large exports, show brief progress or "Exporting..." state on the button
- If multiple formats are available, use a split button or a small dropdown menu

## Anti-patterns
- Don't open a "Save As" dialog — use programmatic download with `<a download>`
- Don't use "Download" as the label — use "Export [format]" for clarity
- Don't export silently with no feedback — at minimum swap button text briefly
- Don't put export as the primary (right-aligned) footer action unless it's the ONLY action

## Example
```tsx
function ExportButton({ data, filename, format }: ExportProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = () => {
    setExporting(true);
    const content = format === "json"
      ? JSON.stringify(data, null, 2)
      : generateMarkdown(data);
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    setTimeout(() => setExporting(false), 1000);
  };

  return (
    <Button
      appearance="subtle"
      icon={<ArrowDownloadIcon />}
      onClick={handleExport}
      disabled={exporting}
    >
      {exporting ? "Exporting..." : `Export ${format.toUpperCase()}`}
    </Button>
  );
}
```
