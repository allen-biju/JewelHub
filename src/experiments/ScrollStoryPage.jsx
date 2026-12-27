import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './ScrollStoryPage.css'

gsap.registerPlugin(ScrollTrigger)

function readVector(vector) {
  return { x: vector.x, y: vector.y, z: vector.z }
}

function getStoryPlacement(index) {
  const width = window.innerWidth
  const compact = width <= 380
  const mobile = width <= 680
  const xValues = compact
    ? [-36, -24, -36, -24]
    : mobile
      ? [-56, -42, -58, -42]
      : [width * 0.2, width * 0.14, width * -0.18, 0]
  const yValues = [0, window.innerHeight * 0.02, window.innerHeight * 0.03, window.innerHeight * -0.02]
  const scaleValues = compact
    ? [1, 0.88, 0.82, 1.08]
    : [1.2, 1.05, 0.95, 1.35]

  return {
    x: xValues[index],
    y: yValues[index],
    scale: scaleValues[index],
  }
}

function ScrollStoryPage({ viewer, viewerElementRef, onNavigate }) {
  const trackRef = useRef(null)

  useEffect(() => {
    const viewerElement = viewerElementRef.current
    if (!viewer || !viewerElement || !trackRef.current) return undefined

    const model = viewer.scene.modelRoot
    const camera = viewer.scene.activeCamera
    const cameraControls = camera.getControls()
    const initial = {
      position: readVector(model.position),
      rotation: readVector(model.rotation),
      scale: readVector(model.scale),
      cameraPosition: readVector(camera.position),
      autoRotate: cameraControls.autoRotate,
    }
    const placementState = getStoryPlacement(0)
    const setPlacement = (placement) => {
      viewerElement.style.setProperty('--story-x', `${placement.x}px`)
      viewerElement.style.setProperty('--story-y', `${placement.y}px`)
      viewerElement.style.setProperty('--story-scale', String(placement.scale))
    }

    cameraControls.autoRotate = false
    cameraControls.stopDamping()
    setPlacement(placementState)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return () => {
        cameraControls.autoRotate = initial.autoRotate
        viewer.setDirty()
        setPlacement(getStoryPlacement(0))
      }
    }

    const modelStates = [
      {
        position: initial.position,
        rotation: initial.rotation,
        scale: initial.scale,
        cameraPosition: initial.cameraPosition,
      },
      {
        position: {
          x: initial.position.x + 1.4,
          y: initial.position.y + 0.35,
          z: initial.position.z,
        },
        rotation: {
          x: initial.rotation.x - Math.PI / 2,
          y: initial.rotation.y,
          z: initial.rotation.z,
        },
        scale: {
          x: initial.scale.x * 1.05,
          y: initial.scale.y * 1.05,
          z: initial.scale.z * 1.05,
        },
        cameraPosition: {
          x: initial.cameraPosition.x - 2,
          y: initial.cameraPosition.y + 1,
          z: initial.cameraPosition.z + 2,
        },
      },
      {
        position: {
          x: initial.position.x - 1.8,
          y: initial.position.y - 0.1,
          z: initial.position.z + 0.2,
        },
        rotation: {
          x: initial.rotation.x - Math.PI / 2,
          y: initial.rotation.y + Math.PI,
          z: initial.rotation.z,
        },
        scale: {
          x: initial.scale.x * 0.94,
          y: initial.scale.y * 0.94,
          z: initial.scale.z * 0.94,
        },
        cameraPosition: {
          x: initial.cameraPosition.x + 4,
          y: initial.cameraPosition.y + 2,
          z: initial.cameraPosition.z - 2,
        },
      },
      {
        position: {
          x: initial.position.x + 0.3,
          y: initial.position.y + 0.25,
          z: initial.position.z,
        },
        rotation: {
          x: initial.rotation.x,
          y: initial.rotation.y + Math.PI * 2,
          z: initial.rotation.z,
        },
        scale: {
          x: initial.scale.x * 1.22,
          y: initial.scale.y * 1.22,
          z: initial.scale.z * 1.22,
        },
        cameraPosition: {
          x: initial.cameraPosition.x,
          y: initial.cameraPosition.y - 1,
          z: initial.cameraPosition.z - 3,
        },
      },
    ]
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: trackRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    })

    modelStates.slice(1).forEach((state, index) => {
      const start = index
      const getTargetPlacement = () => getStoryPlacement(index + 1)
      timeline.to(model.position, { ...state.position, duration: 1, ease: 'none' }, start)
      timeline.to(model.rotation, { ...state.rotation, duration: 1, ease: 'none' }, start)
      timeline.to(model.scale, { ...state.scale, duration: 1, ease: 'none' }, start)
      timeline.to(camera.position, { ...state.cameraPosition, duration: 1, ease: 'none' }, start)
      timeline.to(placementState, {
        x: () => getTargetPlacement().x,
        y: () => getTargetPlacement().y,
        scale: () => getTargetPlacement().scale,
        duration: 1,
        ease: 'none',
        onUpdate: () => {
          viewerElement.style.setProperty('--story-x', `${placementState.x}px`)
          viewerElement.style.setProperty('--story-y', `${placementState.y}px`)
          viewerElement.style.setProperty('--story-scale', String(placementState.scale))
        },
      }, start)
    })

    timeline.eventCallback('onUpdate', () => {
      camera.positionUpdated()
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
      cameraControls.autoRotate = initial.autoRotate
      viewer.setDirty()
      setPlacement(getStoryPlacement(0))
    }
  }, [viewer, viewerElementRef])

  return (
    <section className="story-page" aria-label="Wedding scroll-story experiment">
      <header className="story-nav">
        <a className="story-mark" href="/story" onClick={(event) => onNavigate(event, '/story')}>
          <span>THE INTEGRATION LAB</span>
          <strong>Objects in a story</strong>
        </a>
        <nav aria-label="Experiment pages">
          <a href="/" onClick={(event) => onNavigate(event, '/')}>3D Model Viewer</a>
          <a
            className="is-current"
            href="/story"
            aria-current="page"
            onClick={(event) => onNavigate(event, '/story')}
          >
            Scroll Story Experiment
          </a>
        </nav>
      </header>

      <div className="story-track" ref={trackRef}>
        <section className="story-section story-hero" aria-labelledby="story-title">
          <div className="story-copy">
            <p className="story-kicker">A study in light, movement & meaning</p>
            <h1 id="story-title">A story held<br />in the light.</h1>
            <p>
              An engagement ring, woven into a quiet wedding-day story. Scroll
              slowly and watch the real 3D model travel with the words.
            </p>
            <a className="story-link" href="#our-story">Begin our story <span aria-hidden="true">↓</span></a>
          </div>
          <span className="story-index">01 <i /> 04</span>
          <p className="story-scroll-cue">SCROLL TO FOLLOW THE STORY</p>
          <div className="hero-orbit" aria-hidden="true" />
        </section>

        <section className="story-section story-memory" id="our-story" aria-labelledby="memory-title">
          <div className="story-copy">
            <p className="story-kicker">Our story · the beginning</p>
            <h2 id="memory-title">It started<br />with a moment.</h2>
            <p>
              Not a grand gesture, but the small things that became everything:
              a familiar laugh, a long walk home, the comfort of being understood.
            </p>
            <p className="story-aside">Somewhere between then and now, we found our always.</p>
          </div>
          <span className="story-index">02 <i /> 04</span>
          <div className="story-sparkle" aria-hidden="true">✳</div>
        </section>

        <section className="story-section story-celebration" aria-labelledby="celebration-title">
          <div className="story-copy">
            <p className="story-kicker">The celebration · chapter two</p>
            <h2 id="celebration-title">A promise,<br />made together.</h2>
            <p>
              Two lives, one shared direction. The ring catches the light as the
              story opens into a day surrounded by the people we love.
            </p>
            <p className="story-aside">A little wonder. A lot of love. Room for every possibility.</p>
          </div>
          <span className="story-index">03 <i /> 04</span>
          <div className="celebration-line" aria-hidden="true" />
        </section>

        <section className="story-section story-finale" aria-labelledby="finale-title">
          <div className="finale-copy">
            <p className="story-kicker">Final showcase · the next chapter</p>
            <h2 id="finale-title">And so,<br />the story continues.</h2>
            <p>
              One small circle. A thousand ordinary, extraordinary days ahead.
            </p>
            <a className="story-link" href="/" onClick={(event) => onNavigate(event, '/')}>
              Back to the model lab <span aria-hidden="true">↗</span>
            </a>
          </div>
          <span className="story-index">04 <i /> 04</span>
          <p className="finale-note">A SCROLL-DRIVEN 3D INTEGRATION EXPERIMENT</p>
        </section>
      </div>
    </section>
  )
}

export default ScrollStoryPage
