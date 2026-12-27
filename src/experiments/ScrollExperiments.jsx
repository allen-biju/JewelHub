import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function vectorValues(vector) {
  return { x: vector.x, y: vector.y, z: vector.z }
}

function ScrollExperiments({ viewer, sticky, onStickyChange }) {
  const runwayRef = useRef(null)
  const [enabled, setEnabled] = useState(false)
  const [mode, setMode] = useState('move')

  useEffect(() => {
    if (!enabled || !runwayRef.current) return undefined

    const model = viewer.scene.modelRoot
    const camera = viewer.scene.activeCamera
    const cameraControls = camera.getControls()
    const autoRotate = cameraControls.autoRotate
    const initial = {
      position: vectorValues(model.position),
      rotation: vectorValues(model.rotation),
      scale: vectorValues(model.scale),
      cameraPosition: vectorValues(camera.position),
    }
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: runwayRef.current,
        start: 'top center',
        end: 'bottom center',
        scrub: 0.6,
      },
    })

    if (mode === 'move') {
      timeline.to(model.position, {
        x: initial.position.x + 2,
        y: initial.position.y + 1,
        ease: 'none',
      })
    } else if (mode === 'scale') {
      timeline.to(model.scale, {
        x: initial.scale.x * 1.6,
        y: initial.scale.y * 1.6,
        z: initial.scale.z * 1.6,
        ease: 'none',
      })
    } else if (mode === 'rotate') {
      timeline.to(model.rotation, {
        x: initial.rotation.x + Math.PI / 3,
        y: initial.rotation.y + Math.PI * 2,
        ease: 'none',
      })
    } else if (mode === 'camera') {
      cameraControls.autoRotate = false
      timeline.to(camera.position, {
        x: initial.cameraPosition.x + 12,
        y: initial.cameraPosition.y + 8,
        z: initial.cameraPosition.z - 18,
        ease: 'none',
      })
    }

    timeline.eventCallback('onUpdate', () => {
      if (mode === 'camera') camera.positionUpdated()
      viewer.setDirty()
    })
    ScrollTrigger.refresh()

    return () => {
      timeline.scrollTrigger?.kill()
      timeline.kill()
      cameraControls.autoRotate = false
      cameraControls.stopDamping()
      model.position.set(initial.position.x, initial.position.y, initial.position.z)
      model.rotation.set(initial.rotation.x, initial.rotation.y, initial.rotation.z)
      model.scale.set(initial.scale.x, initial.scale.y, initial.scale.z)
      camera.position.set(
        initial.cameraPosition.x,
        initial.cameraPosition.y,
        initial.cameraPosition.z,
      )
      camera.positionUpdated()
      cameraControls.autoRotate = autoRotate
      viewer.setDirty()
    }
  }, [enabled, mode, viewer])

  return (
    <section className="scroll-lab" aria-labelledby="scroll-heading">
      <div className="scroll-lab-heading">
        <div>
          <p className="eyebrow">Stage 6 · scroll interaction</p>
          <h2 id="scroll-heading">Scroll-driven experiments</h2>
        </div>
      </div>

      <div className="scroll-controls">
        <label className="checkbox-control">
          <input
            type="checkbox"
            checked={sticky}
            onChange={(event) => onStickyChange(event.target.checked)}
          />
          Keep the viewer sticky while scrolling
        </label>

        <label className="checkbox-control">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          Enable scroll-linked animation
        </label>

        <label className="layout-field scroll-mode">
          <span>Animation target</span>
          <select value={mode} onChange={(event) => setMode(event.target.value)}>
            <option value="move">Move model</option>
            <option value="scale">Scale model</option>
            <option value="rotate">Rotate model</option>
            <option value="camera">Move camera viewpoint</option>
          </select>
        </label>
      </div>

      <p className="layout-help">
        Animation is off by default. Enable it, then scroll through the runway;
        switching it off restores the model and camera values from when the test began.
      </p>

      <div className="scroll-runway" ref={runwayRef}>
        <article className="scroll-step">
          <p className="eyebrow">Scroll phase 01</p>
          <h3>Enter the experiment</h3>
          <p>Observe the viewer in normal document flow, or enable sticky positioning above.</p>
        </article>
        <article className="scroll-step">
          <p className="eyebrow">Scroll phase 02</p>
          <h3>Track progress</h3>
          <p>With an animation enabled, the selected model or camera property follows scroll progress.</p>
        </article>
        <article className="scroll-step">
          <p className="eyebrow">Scroll phase 03</p>
          <h3>Leave and reset</h3>
          <p>Disable the animation to restore the values captured at the start of this experiment.</p>
        </article>
      </div>
    </section>
  )
}

export default ScrollExperiments
