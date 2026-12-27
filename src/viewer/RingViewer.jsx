import { useEffect, useRef, useState } from 'react'

const MODEL_URL = '/models/ring/ring.glb'
const SCENE_URL = '/models/ring/ring.vjson'
const PROJECT = {
  modelUrl: MODEL_URL,
  sceneConfig: {
    type: 'PresetLibraryPlugin',
    VJSON: {
      path: SCENE_URL,
      name: 'ring.vjson',
      isCustom: true,
      config: {
        usePresetCamera: true,
        usePresetLoadingPlugin: false,
        usePresetInteractionPlugin: false,
        usePresetParallaxMappingPlugin: false,
        usePresetRendererUiPlugin: false,
        usePresetCameraViewPlugin: false,
        usePresetMaterialConfiguratorPlugin: false,
        usePresetSwitchNodePlugin: false,
      },
    },
  },
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error)
}

function RingViewer({ onReady, viewerElementRef, storyMode, height, backdrop, backgroundColor }) {
  const containerRef = useRef(null)
  const [status, setStatus] = useState('Starting iJewel3D Mini Viewer…')
  const [error, setError] = useState('')
  const [warning, setWarning] = useState('')

  useEffect(() => {
    let viewerApp
    let sceneReady = false
    let readyReported = false
    let disposed = false

    const updateStatus = (value) => {
      if (!disposed) setStatus(value)
    }

    const reportReady = () => {
      if (viewerApp && sceneReady && !readyReported && !disposed) {
        readyReported = true
        onReady(viewerApp)
      }
    }

    const onViewerReady = (event) => {
      if (!event.detail.viewer) {
        setError('The iJewel3D Viewer initialized without a WebGi viewer instance.')
        setStatus('Could not initialize the WebGi viewer')
        return
      }
      viewerApp = event.detail.viewer
      updateStatus('Loading ring model…')
      reportReady()
    }

    const onSceneReady = () => {
      updateStatus('GLB and exported VJSON loaded')
      sceneReady = true
      reportReady()
    }

    const onShaderDecodeFailed = () => {
      if (!disposed) {
        setWarning('iJewel3D reported a shader decode failure. Diamond rendering may be affected.')
      }
      console.warn('iJewel3D shader decode failed; verify WebGi is loaded from the official CDN.')
    }

    window.addEventListener('ijewel-viewer-ready', onViewerReady)
    window.addEventListener('ijewel-scene-ready', onSceneReady)
    window.addEventListener('ijewel-shader-decode-failed', onShaderDecodeFailed)

    try {
      if (!window.ijewelViewer?.Viewer) {
        throw new Error('The iJewel3D Mini Viewer SDK did not load. Check the official CDN scripts.')
      }

      new window.ijewelViewer.Viewer(
        containerRef.current,
        PROJECT,
        {
          transparentBg: true,
          showLogo: false,
          showCard: false,
          showConfigurator: false,
          showUiButtons: true,
          showZoomButtons: true,
          enableZoom: true,
          enableScrollWheel: false,
          disableInteractionPrompt: true,
        },
      )
    } catch (initializationError) {
      setError(getErrorMessage(initializationError))
      setStatus('Could not initialize the iJewel3D Viewer')
      console.error('iJewel3D Viewer initialization failed:', initializationError)
    }

    return () => {
      disposed = true
      window.removeEventListener('ijewel-viewer-ready', onViewerReady)
      window.removeEventListener('ijewel-scene-ready', onSceneReady)
      window.removeEventListener('ijewel-shader-decode-failed', onShaderDecodeFailed)
    }
  }, [onReady])

  useEffect(() => {
    if (!storyMode || !containerRef.current) return undefined

    let viewerStyle
    const installStoryStyles = () => {
      const shadowHost = Array.from(containerRef.current.children)
        .find((child) => child.shadowRoot)
      if (!shadowHost) return false

      viewerStyle = document.createElement('style')
      viewerStyle.dataset.storyViewerControls = 'true'
      viewerStyle.textContent = `
        .viewer-options,
        .zoom-buttons,
        button,
        [role="button"] {
          display: none !important;
        }
      `
      shadowHost.shadowRoot.appendChild(viewerStyle)
      return true
    }

    if (installStoryStyles()) {
      return () => viewerStyle?.remove()
    }

    const observer = new MutationObserver(() => {
      if (installStoryStyles()) observer.disconnect()
    })
    observer.observe(containerRef.current, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      viewerStyle?.remove()
    }
  }, [storyMode])

  return (
    <div className="viewer-experiment" ref={viewerElementRef}>
      <div
        className={`viewer-host ${backdrop === 'checkerboard' ? 'is-checkerboard' : 'is-solid'}`}
        ref={containerRef}
        aria-label="iJewel3D ring model viewer"
        style={{
          height: `${height}px`,
          '--viewer-background': backgroundColor,
        }}
      />
      <div className="viewer-readout">
        <p className={error ? 'viewer-status is-error' : 'viewer-status'} role={error ? 'alert' : 'status'}>
          {status}
          {error && <span className="error-detail">{error}</span>}
        </p>
        <p className="viewer-note">
          Mini Viewer option <code>transparentBg: true</code> · model and VJSON are loaded from this site
        </p>
        {warning && <p className="viewer-warning" role="alert">{warning}</p>}
      </div>
    </div>
  )
}

export default RingViewer
