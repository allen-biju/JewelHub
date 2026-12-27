const LAYOUTS = [
  ['responsive', 'Responsive container'],
  ['full-width', 'Full-width section'],
  ['fixed', 'Fixed-size container'],
  ['two-column', 'Two-column layout'],
  ['full-screen', 'Full-screen section'],
  ['mobile', 'Mobile-sized container'],
]

function LayoutControls({
  layout,
  onLayoutChange,
  width,
  onWidthChange,
  height,
  onHeightChange,
  backdrop,
  onBackdropChange,
  backgroundColor,
  onBackgroundColorChange,
}) {
  return (
    <section className="control-panel layout-controls" aria-labelledby="layout-controls-heading">
      <div className="control-heading">
        <div>
          <p className="eyebrow">Stage 5 · layout compatibility</p>
          <h2 id="layout-controls-heading">Container and background</h2>
        </div>
      </div>

      <div className="layout-control-grid">
        <label className="layout-field">
          <span>Layout experiment</span>
          <select value={layout} onChange={(event) => onLayoutChange(event.target.value)}>
            {LAYOUTS.map(([value, label]) => (
              <option value={value} key={value}>{label}</option>
            ))}
          </select>
        </label>

        <label className="layout-field">
          <span>Viewer width (px)</span>
          <input
            type="number"
            min="300"
            max="1800"
            step="10"
            value={width}
            onChange={(event) => {
              const value = Number(event.target.value)
              if (Number.isFinite(value)) onWidthChange(Math.min(1800, Math.max(300, value)))
            }}
          />
        </label>

        <label className="layout-field">
          <span>Viewer height (px)</span>
          <input
            type="number"
            min="280"
            max="1000"
            step="10"
            value={height}
            onChange={(event) => {
              const value = Number(event.target.value)
              if (Number.isFinite(value)) onHeightChange(Math.min(1000, Math.max(280, value)))
            }}
          />
        </label>

        <label className="layout-field">
          <span>Page backdrop beneath the transparent canvas</span>
          <select value={backdrop} onChange={(event) => onBackdropChange(event.target.value)}>
            <option value="checkerboard">Checkerboard (inspect alpha)</option>
            <option value="solid">Solid pale background</option>
            <option value="custom">Custom color</option>
          </select>
        </label>

        {backdrop === 'custom' && (
          <label className="layout-field color-field">
            <span>Custom page color</span>
            <input
              type="color"
              value={backgroundColor}
              onChange={(event) => onBackgroundColorChange(event.target.value)}
            />
          </label>
        )}
      </div>

      <p className="layout-help">
        The Mini Viewer canvas stays transparent. These backdrop choices change the HTML
        behind it, so checkerboard visibility is a direct alpha check.
      </p>
    </section>
  )
}

export default LayoutControls
