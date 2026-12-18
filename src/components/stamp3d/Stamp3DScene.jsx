import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { Color, LatheGeometry, PMREMGenerator, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, Vector3 } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { stampPose, PAD, CARD, HIT } from '../../lib/stamp3d.js'
import { drawImpression, drawWood, drawFelt, drawBlob } from './textures.js'

/*
  The 3D thappa. Everything is built from code — a lathe-turned wooden
  handle, a brass ferrule, a rubber die with the mohar on it (mirrored, as a
  real die is), a tin ink pad, and the namoona card. No model files, no
  network. The scene only renders when scroll progress changes
  (frameloop="demand"), so it costs nothing while you read.
*/
const INK = '#3d22b3'

// handle profile, bottom → top (x = radius, y = height), turned on a lathe
const HANDLE = [
  [0.62, 0],
  [0.6, 0.08],
  [0.36, 0.22],
  [0.26, 0.5],
  [0.24, 0.9],
  [0.3, 1.15],
  [0.46, 1.32],
  [0.5, 1.48],
  [0.42, 1.62],
  [0.22, 1.7],
  [0, 1.72],
].map(([x, y]) => new Vector2(x, y))

function useLoaded(url) {
  return useMemo(() => {
    const t = new TextureLoader().load(url)
    t.colorSpace = SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [url])
}

/** Card with the stamped version spreading out from where the stamp hit. */
function Card({ plain, stamped, reveal }) {
  const plainT = useLoaded(plain)
  const stampT = useLoaded(stamped)
  const mat = useMemo(
    () =>
      new ShaderMaterial({
        transparent: true,
        uniforms: { map: { value: stampT }, uReveal: { value: 0 }, uCenter: { value: new Vector2(0.5 + HIT.x / CARD.w, 0.5 - HIT.z / CARD.h) }, uAspect: { value: CARD.w / CARD.h } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `
          uniform sampler2D map; uniform float uReveal; uniform vec2 uCenter; uniform float uAspect; varying vec2 vUv;
          void main(){
            vec2 d = (vUv - uCenter) * vec2(uAspect, 1.0);
            float ang = atan(d.y, d.x);
            float edge = uReveal * 2.1 + 0.03 * sin(ang * 9.0) + 0.02 * sin(ang * 23.0);
            float a = 1.0 - smoothstep(edge - 0.05, edge, length(d));
            vec4 c = texture2D(map, vUv);
            gl_FragColor = vec4(c.rgb, a);
            #include <colorspace_fragment>
          }`,
      }),
    [stampT],
  )
  mat.uniforms.uReveal.value = reveal
  return (
    <group rotation-x={-Math.PI / 2}>
      <mesh>
        <planeGeometry args={[CARD.w, CARD.h]} />
        <meshBasicMaterial map={plainT} toneMapped={false} />
      </mesh>
      <mesh position-z={0.002} material={mat}>
        <planeGeometry args={[CARD.w, CARD.h]} />
      </mesh>
      {/* the card's thickness, so it reads as an object on the table */}
      <mesh position-z={-0.02}>
        <planeGeometry args={[CARD.w + 0.04, CARD.h + 0.04]} />
        <meshBasicMaterial color="#d9c9a8" />
      </mesh>
    </group>
  )
}

function Stamp({ pose, tex }) {
  const lathe = useMemo(() => new LatheGeometry(HANDLE, 48), [])
  const dieMat = useRef()
  const inkCol = useMemo(() => new Color(INK), [])
  const white = useMemo(() => new Color('#ffffff'), [])
  useEffect(() => {
    if (dieMat.current) dieMat.current.color.copy(white).lerp(inkCol, pose.inked * 0.9)
  })
  const sq = 1 - pose.squash * 0.45
  return (
    <group position={[pose.x, pose.y, pose.z]} rotation={[pose.tiltX, pose.spin, pose.tiltZ, 'YXZ']} scale={0.8}>
      {/* rubber die: side, top, bottom (the mohar, mirrored) */}
      <mesh position-y={0.06 * sq} scale-y={sq}>
        <cylinderGeometry args={[1, 1, 0.12, 64]} />
        <meshStandardMaterial attach="material-0" color="#2a1d3b" roughness={0.9} />
        <meshStandardMaterial attach="material-1" color="#2a1d3b" roughness={0.9} />
        <meshStandardMaterial attach="material-2" ref={dieMat} map={tex.die} roughness={0.7} />
      </mesh>
      {/* wooden block */}
      <mesh position-y={0.12 * sq + 0.15}>
        <cylinderGeometry args={[1.04, 1.06, 0.3, 64]} />
        <meshStandardMaterial map={tex.wood} color="#9a6440" roughness={0.55} />
      </mesh>
      {/* brass ferrule */}
      <mesh position-y={0.12 * sq + 0.34}>
        <cylinderGeometry args={[0.66, 0.7, 0.08, 48]} />
        <meshStandardMaterial color="#c79b45" metalness={0.85} roughness={0.32} />
      </mesh>
      {/* turned handle */}
      <mesh geometry={lathe} position-y={0.12 * sq + 0.38}>
        <meshStandardMaterial map={tex.wood} color="#a86d45" roughness={0.45} />
      </mesh>
    </group>
  )
}

function InkPad({ felt }) {
  return (
    <group position={[PAD.x, 0, PAD.z]}>
      <mesh position-y={0.15}>
        <boxGeometry args={[2.1, 0.3, 2.1]} />
        <meshStandardMaterial color="#3a3550" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position-y={0.301} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.85, 1.85]} />
        <meshStandardMaterial map={felt} roughness={1} />
      </mesh>
    </group>
  )
}

function Mark({ tex, pose, spinAtHit }) {
  return (
    <mesh position={[HIT.x, 0.004, HIT.z]} rotation={[-Math.PI / 2, 0, -spinAtHit]}>
      <planeGeometry args={[1.6, 1.6]} />
      <meshBasicMaterial map={tex} transparent opacity={pose.mark * 0.82} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function Shadow({ tex, pose }) {
  const h = Math.max(0, pose.y)
  return (
    <mesh position={[pose.x, 0.003, pose.z]} rotation-x={-Math.PI / 2} scale={1 + h * 0.3}>
      <planeGeometry args={[2.6, 2.6]} />
      <meshBasicMaterial map={tex} transparent opacity={Math.max(0, 0.9 - h * 0.22)} depthWrite={false} />
    </mesh>
  )
}

/** Camera: three-quarter view of pad + card, ending straight above the card. Fits portrait phones. */
function Rig({ cam, p }) {
  const { camera, size, invalidate, gl, scene } = useThree()
  useEffect(() => {
    const pm = new PMREMGenerator(gl)
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    invalidate()
    return () => {
      env.dispose()
      pm.dispose()
    }
  }, [gl, scene, invalidate])
  useEffect(() => {
    const aspect = size.width / size.height
    const fit = Math.max(1.35, 1.55 / aspect) // portrait screens step back further
    const from = new Vector3(0.6, 5.2 * fit, 7.4 * fit)
    const fromLook = new Vector3(-0.95, 1.25, 0)
    const to = new Vector3(HIT.x, 7.6 * Math.max(1.4, 0.95 / aspect), 0.9)
    const toLook = new Vector3(HIT.x, 0, 0)
    camera.position.lerpVectors(from, to, cam)
    camera.lookAt(fromLook.lerp(toLook, cam))
    camera.updateProjectionMatrix()
    invalidate()
  }, [cam, p, size, camera, invalidate])
  return null
}

export default function Stamp3DScene({ p, imgs }) {
  const pose = stampPose(p)
  const spinAtHit = stampPose(0.64).spin
  const tex = useMemo(
    () => ({
      die: drawImpression({ ink: '#cfc6e8', bg: '#2a1d3b', mirror: true }),
      mark: drawImpression({ ink: INK }),
      wood: drawWood(),
      felt: drawFelt(INK),
      blob: drawBlob(),
    }),
    [],
  )
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex])
  return (
    <Canvas frameloop="demand" dpr={[1, 1.75]} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }} camera={{ fov: 30, near: 0.1, far: 60 }} aria-hidden="true">
      <hemisphereLight args={['#fff6e8', '#b9a27c', 1.1]} />
      <directionalLight position={[4, 9, 3]} intensity={1.7} />
      <Rig cam={pose.cam} p={p} />
      <InkPad felt={tex.felt} />
      <Card plain={imgs.plain} stamped={imgs.stamped} reveal={pose.reveal} />
      <Mark tex={tex.mark} pose={pose} spinAtHit={spinAtHit} />
      <Shadow tex={tex.blob} pose={pose} />
      <Stamp pose={{ ...pose, y: Math.max(pose.y, 0) }} tex={tex} />
      <Invalidate p={p} />
    </Canvas>
  )
}

function Invalidate({ p }) {
  const { invalidate } = useThree()
  useEffect(() => {
    invalidate()
  }, [p, invalidate])
  return null
}

