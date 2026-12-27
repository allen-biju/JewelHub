import { useEffect, useRef, useState } from 'react'
import './App.css'
import LayoutControls from './controls/LayoutControls.jsx'
import ViewerControlPanel from './controls/ViewerControlPanel.jsx'
import ScrollStoryPage from './experiments/ScrollStoryPage.jsx'
import ScrollExperiments from './experiments/ScrollExperiments.jsx'
import RingViewer from './viewer/RingViewer.jsx'

const experiments = [
  {
    id: 'rendering',
    title: 'A. Basic rendering',
    description: 'Compare transparent and solid backgrounds, container sizes, and viewport changes.',
    status: 'Rendered locally; Playground comparison pending',
  },
  {
    id: 'manipulation',
    title: 'B. Model manipulation',
    description: 'Inspect model transforms, camera position and zoom, and auto-rotation.',
    status: 'Live controls available above',
  },
  {
    id: 'interaction',
    title: 'C. Webpage interaction',
    description: 'Compare normal flow with optional sticky positioning and scroll-linked motion.',
    status: 'Sticky and scroll controls available above; animation starts off',
  },
  {
    id: 'layouts',
    title: 'D. Layout compatibility',
    description: 'Try responsive, fixed-size, two-column, full-width, and mobile-sized containers.',
    status: 'Layout presets available above',
  },
]

function pageFromPath(pathname) {
  return pathname === '/story' ? 'story' : 'viewer'
}

function App() {
  const [viewer, setViewer] = useState(null)
  const [activePage, setActivePage] = useState(() => pageFromPath(window.location.pathname))
  const [layout, setLayout] = useState('responsive')
  const [viewerWidth, setViewerWidth] = useState(640)
  const [viewerHeight, setViewerHeight] = useState(540)
  const [backdrop, setBackdrop] = useState('checkerboard')
  const [backgroundColor, setBackgroundColor] = useState('#f5f6f8')
  const [sticky, setSticky] = useState(false)
  const viewerElementRef = useRef(null)

  useEffect(() => {
    const syncPage = () => setActivePage(pageFromPath(window.location.pathname))
    window.addEventListener('popstate', syncPage)
    return () => window.removeEventListener('popstate', syncPage)
  }, [])

  useEffect(() => {
    document.title = activePage === 'story'
      ? 'A Story Held in the Light · iJewel3D Lab'
      : 'iJewel3D Ring Viewer Lab'
  }, [activePage])

  const navigateTo = (event, path) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    if (window.location.pathname !== path) window.history.pushState({}, '', path)
    setActivePage(pageFromPath(path))
  }

  return (
    <div className={`app-shell${activePage === 'story' ? ' is-story' : ''}`}>
      <main className="app-main">
        <div className={`lab${sticky && activePage === 'viewer' ? ' is-sticky' : ''}${activePage === 'story' ? ' story-host' : ''}`}>
          <header className="topbar">
            <a className="wordmark" href="#top">iJewel3D / Integration Lab</a>
            <nav className="page-nav" aria-label="Experiment pages">
              <a
                href="/"
                aria-current={activePage === 'viewer' ? 'page' : undefined}
                onClick={(event) => navigateTo(event, '/')}
              >
                3D Model Viewer
              </a>
              <a
                href="/story"
                aria-current={activePage === 'story' ? 'page' : undefined}
                onClick={(event) => navigateTo(event, '/story')}
              >
                Scroll Story Experiment
              </a>
            </nav>
            <span className="stage-badge">Stage 5 · layout experiments</span>
          </header>

          <section className="intro" id="top">
            <p className="eyebrow">Standalone browser experiment</p>
            <h1>Ring viewer laboratory</h1>
            <p className="intro-copy">
              A small, isolated workspace for checking how an exported iJewel3D ring
              behaves in an ordinary React webpage.
            </p>
          </section>

          <section
            className={`workspace layout-${layout}`}
            aria-labelledby="viewer-heading"
            style={{
              '--viewer-width': `${viewerWidth}px`,
              '--viewer-height': `${viewerHeight}px`,
            }}
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow">Stage 2 · SDK integration</p>
                <h2 id="viewer-heading">Basic rendering</h2>
              </div>
              <span className="status">GLB and VJSON loaded</span>
            </div>

            <RingViewer
              onReady={setViewer}
              viewerElementRef={viewerElementRef}
              storyMode={activePage === 'story'}
              height={viewerHeight}
              backdrop={backdrop}
              backgroundColor={backgroundColor}
            />
            <div className="layout-note">
              <h3>Two-column layout test</h3>
              <p>
                The viewer canvas remains in the first column while ordinary HTML
                content occupies the second. Resize the browser to observe how the
                grid and canvas adapt.
              </p>
            </div>
          </section>

          {viewer && <ViewerControlPanel viewer={viewer} />}
          <LayoutControls
            layout={layout}
            onLayoutChange={setLayout}
            width={viewerWidth}
            onWidthChange={setViewerWidth}
            height={viewerHeight}
            onHeightChange={setViewerHeight}
            backdrop={backdrop}
            onBackdropChange={setBackdrop}
            backgroundColor={backgroundColor}
            onBackgroundColorChange={setBackgroundColor}
          />

          <section className="experiments" aria-label="Planned experiment areas">
            {experiments.map((experiment) => (
              <article className="experiment-card" id={experiment.id} key={experiment.id}>
                <p className="eyebrow">Experiment status</p>
                <h2>{experiment.title}</h2>
                <p>{experiment.description}</p>
                <span className="muted-status">{experiment.status}</span>
              </article>
            ))}
          </section>

          {viewer && activePage === 'viewer' && (
            <ScrollExperiments
              viewer={viewer}
              sticky={sticky}
              onStickyChange={setSticky}
            />
          )}

          <footer className="footer">
            <span>Standalone workspace · no invitation-project code reused</span>
            <a href="https://ijewel3d.com/docs/developers/viewer/api-reference.html">
              Official Mini Viewer API docs
            </a>
          </footer>
        </div>
        {activePage === 'story' && (
          <ScrollStoryPage
            viewer={viewer}
            viewerElementRef={viewerElementRef}
            onNavigate={navigateTo}
          />
        )}
      </main>
    </div>
  )
}

export default App
