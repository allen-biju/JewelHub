import { useEffect, useMemo, useState } from 'react'

const AXES = ['x', 'y', 'z']
const RADIANS_TO_DEGREES = 180 / Math.PI
const DEGREES_TO_RADIANS = Math.PI / 180

function readVector(vector) {
  return { x: vector.x, y: vector.y, z: vector.z }
}

function getDistance(position, target) {
  return Math.hypot(
    position.x - target.x,
    position.y - target.y,
    position.z - target.z,
  )
}

function NumberControl({ label, value, step = 0.1, onChange }) {
  return (
    <label className="number-control">
      <span>{label}</span>
      <input
        type="number"
        step={step}
        value={Number(value.toFixed(3))}
        onChange={(event) => {
          const nextValue = Number(event.target.value)
          if (Number.isFinite(nextValue)) onChange(nextValue)
        }}
      />
    </label>
  )
}

function AxisControls({ title, values, step, onChange }) {
  return (
    <fieldset className="axis-controls">
      <legend>{title}</legend>
      <div className="axis-grid">
        {AXES.map((axis) => (
          <NumberControl
            key={axis}
            label={axis.toUpperCase()}
            value={values[axis]}
            step={step}
            onChange={(value) => onChange(axis, value)}
          />
        ))}
      </div>
    </fieldset>
  )
}

function ViewerControlPanel({ viewer }) {
  const initial = useMemo(() => {
    const model = viewer.scene.modelRoot
    const camera = viewer.scene.activeCamera
    const cameraControls = camera.getControls()
    const cameraTarget = readVector(cameraControls.target)

    return {
      modelPosition: readVector(model.position),
      modelRotation: {
        x: model.rotation.x * RADIANS_TO_DEGREES,
        y: model.rotation.y * RADIANS_TO_DEGREES,
        z: model.rotation.z * RADIANS_TO_DEGREES,
      },
      modelScale: readVector(model.scale),
      cameraPosition: readVector(camera.position),
      cameraTarget,
      autoRotate: Boolean(cameraControls.autoRotate),
    }
  }, [viewer])

  const [modelPosition, setModelPosition] = useState(initial.modelPosition)
  const [modelRotation, setModelRotation] = useState(initial.modelRotation)
  const [scaleMultiplier, setScaleMultiplier] = useState(1)
  const [cameraPosition, setCameraPosition] = useState(initial.cameraPosition)
  const [autoRotate, setAutoRotate] = useState(initial.autoRotate)

  const cameraDistance = getDistance(cameraPosition, initial.cameraTarget)

  useEffect(() => {
    const cameraControls = viewer.scene.activeCamera.getControls()
    const syncCameraPosition = () => {
      setCameraPosition(readVector(viewer.scene.activeCamera.position))
    }

    cameraControls.addEventListener('change', syncCameraPosition)
    return () => cameraControls.removeEventListener('change', syncCameraPosition)
  }, [viewer])

  const markSceneDirty = () => viewer.setDirty()

  const updateModelPosition = (axis, value) => {
    const next = { ...modelPosition, [axis]: value }
    setModelPosition(next)
    viewer.scene.modelRoot.position.set(next.x, next.y, next.z)
    markSceneDirty()
  }

  const updateModelRotation = (axis, value) => {
    const next = { ...modelRotation, [axis]: value }
    setModelRotation(next)
    viewer.scene.modelRoot.rotation.set(
      next.x * DEGREES_TO_RADIANS,
      next.y * DEGREES_TO_RADIANS,
      next.z * DEGREES_TO_RADIANS,
    )
    markSceneDirty()
  }

  const updateScale = (value) => {
    setScaleMultiplier(value)
    viewer.scene.modelRoot.scale.set(
      initial.modelScale.x * value,
      initial.modelScale.y * value,
      initial.modelScale.z * value,
    )
    markSceneDirty()
  }

  const updateCameraPosition = (axis, value) => {
    const next = { ...cameraPosition, [axis]: value }
    setCameraPosition(next)
    viewer.scene.activeCamera.position.set(next.x, next.y, next.z)
    viewer.scene.activeCamera.positionUpdated()
  }

  const updateCameraDistance = (value) => {
    if (cameraDistance <= 0) return

    const direction = {
      x: cameraPosition.x - initial.cameraTarget.x,
      y: cameraPosition.y - initial.cameraTarget.y,
      z: cameraPosition.z - initial.cameraTarget.z,
    }
    const ratio = value / cameraDistance
    const next = {
      x: initial.cameraTarget.x + direction.x * ratio,
      y: initial.cameraTarget.y + direction.y * ratio,
      z: initial.cameraTarget.z + direction.z * ratio,
    }

    setCameraPosition(next)
    viewer.scene.activeCamera.position.set(next.x, next.y, next.z)
    viewer.scene.activeCamera.positionUpdated()
  }

  const updateAutoRotate = (value) => {
    setAutoRotate(value)
    viewer.scene.activeCamera.getControls().autoRotate = value
    markSceneDirty()
  }

  const reset = () => {
    const model = viewer.scene.modelRoot
    const camera = viewer.scene.activeCamera
    const cameraControls = camera.getControls()

    model.position.set(
      initial.modelPosition.x,
      initial.modelPosition.y,
      initial.modelPosition.z,
    )
    model.rotation.set(
      initial.modelRotation.x * DEGREES_TO_RADIANS,
      initial.modelRotation.y * DEGREES_TO_RADIANS,
      initial.modelRotation.z * DEGREES_TO_RADIANS,
    )
    model.scale.set(
      initial.modelScale.x,
      initial.modelScale.y,
      initial.modelScale.z,
    )
    cameraControls.autoRotate = false
    cameraControls.stopDamping()
    cameraControls.target.set(
      initial.cameraTarget.x,
      initial.cameraTarget.y,
      initial.cameraTarget.z,
    )
    camera.position.set(
      initial.cameraPosition.x,
      initial.cameraPosition.y,
      initial.cameraPosition.z,
    )
    camera.positionUpdated()
    cameraControls.autoRotate = initial.autoRotate

    setModelPosition(initial.modelPosition)
    setModelRotation(initial.modelRotation)
    setScaleMultiplier(1)
    setCameraPosition(initial.cameraPosition)
    setAutoRotate(initial.autoRotate)
    markSceneDirty()
  }

  return (
    <section className="control-panel" aria-labelledby="controls-heading">
      <div className="control-heading">
        <div>
          <p className="eyebrow">Stage 4 · model and camera</p>
          <h2 id="controls-heading">Live controls</h2>
        </div>
        <button className="reset-button" type="button" onClick={reset}>
          Reset to loaded configuration
        </button>
      </div>

      <div className="control-grid">
        <div className="control-group">
          <h3>Model transform</h3>
          <AxisControls
            title="Position"
            values={modelPosition}
            onChange={updateModelPosition}
          />
          <AxisControls
            title="Rotation (degrees)"
            values={modelRotation}
            step={1}
            onChange={updateModelRotation}
          />
          <label className="range-control">
            <span>Scale multiplier <output>{scaleMultiplier.toFixed(2)}×</output></span>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.05"
              value={scaleMultiplier}
              onChange={(event) => updateScale(Number(event.target.value))}
            />
          </label>
        </div>

        <div className="control-group">
          <h3>Camera</h3>
          <AxisControls
            title="Position"
            values={cameraPosition}
            onChange={updateCameraPosition}
          />
          <label className="range-control">
            <span>Distance from target <output>{cameraDistance.toFixed(2)}</output></span>
            <input
              type="range"
              min="1"
              max="250"
              step="0.5"
              value={Math.min(cameraDistance, 250)}
              onChange={(event) => updateCameraDistance(Number(event.target.value))}
            />
          </label>
          <label className="checkbox-control">
            <input
              type="checkbox"
              checked={autoRotate}
              onChange={(event) => updateAutoRotate(event.target.checked)}
            />
            Auto-rotate camera
          </label>
        </div>
      </div>
    </section>
  )
}

export default ViewerControlPanel
