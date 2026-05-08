# DESIGN.md — Voice Annotation Plugin

Documents custom visual compositions unique to this plugin. Standard DC components (buttons, cards, badges) are not listed here — those are documented in Storybook.

## Custom Compositions

### recording-indicator
A pulsing circle displayed when the user is actively recording. Replaces the status banner content.

```yaml
recording-indicator:
  backgroundColor: tokens.colorPaletteRedBackground2   # dark: #3a1a1a / light: #fde7e9
  iconColor: tokens.colorPaletteRedForeground2          # dark: #ff6b6b / light: #d13438
  animation: pulse 1s ease-in-out infinite (scale 1→1.15)
  size: 48px diameter
  borderRadius: tokens.borderRadiusCircular
  iconSize: 20px (microphone SVG)
```

Visual states:
- **active**: pulsing scale animation, mic icon centered
- **hidden**: not rendered (only shown when `phase === 'recording'`)

---

### annotation-badge (page overlay)
A small pill injected directly onto annotated page elements. Lives in `document.body`, not in the plugin panel.

```yaml
annotation-badge:
  backgroundColor: tokens.colorBrandBackground            # #0f6cbd
  color: tokens.colorNeutralForegroundOnBrand             # #fff
  borderRadius: tokens.borderRadiusXLarge                 # 12px pill
  padding: 2px 7px
  fontSize: 11px
  fontWeight: 600
  maxWidth: 180px
  position: absolute, top: -8px, right: -8px
  zIndex: 9999
  boxShadow: 0 1px 4px rgba(0,0,0,0.25)
  prefix: 🎙 emoji + first 40 chars of annotation text
```

Visual states:
- **default**: visible on element corner
- **truncated**: text truncated at 40 chars with ellipsis; full text in `title` tooltip

---

### status-banner
Full-width strip at the top of the plugin panel showing current phase.

```yaml
status-banner:
  height: 40px min
  padding: 10px 14px
  fontSize: 12px
  borderBottom: 1px solid tokens.colorNeutralStroke1
```

Phase-driven background colors:
| Phase | Background token |
|---|---|
| idle (no element) | tokens.colorNeutralBackground2 |
| idle (element selected) | tokens.colorPaletteGreenBackground2 |
| picking | tokens.colorNeutralBackground2 |
| recording | tokens.colorPaletteRedBackground2 |
| processing | tokens.colorPaletteBlueBackground2 |
