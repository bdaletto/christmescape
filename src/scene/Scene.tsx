import { useEffect, useRef } from 'react'
import { mountScene, type SceneHandle, type SceneOptions } from './scene.ts'

/** The Christmas scene behind every screen: mounted once, then updated in place. */
export function Scene({ camera, boots, doudou, fire }: SceneOptions) {
  const host = useRef<HTMLDivElement>(null)
  const handle = useRef<SceneHandle | null>(null)
  const first = useRef({ camera, boots, doudou, fire })

  useEffect(() => {
    const scene = mountScene(host.current!, first.current)
    handle.current = scene
    return () => {
      scene.destroy()
      handle.current = null
    }
  }, [])

  useEffect(() => { handle.current?.setCamera(camera) }, [camera])
  useEffect(() => { handle.current?.setBoots(boots ?? true) }, [boots])
  useEffect(() => { handle.current?.setFire(fire ?? true) }, [fire])
  const label = doudou?.label, image = doudou?.image, box = doudou?.box, hearth = doudou?.hearth // box: a constant of BOXES, a stable reference
  useEffect(() => { handle.current?.setDoudou(label === undefined ? undefined : { label, image, box, hearth }) }, [label, image, box, hearth])

  return <div className="scene" ref={host} />
}
