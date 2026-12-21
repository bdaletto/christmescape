import { useEffect, useRef } from 'react'
import { mountScene, type SceneHandle, type SceneOptions } from './scene.ts'

/** The Christmas scene behind every screen: mounted once, then updated in place. */
export function Scene({ camera, boots, doudou }: SceneOptions) {
  const host = useRef<HTMLDivElement>(null)
  const handle = useRef<SceneHandle | null>(null)
  const first = useRef({ camera, boots, doudou })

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
  const label = doudou?.label, image = doudou?.image, box = doudou?.box // box follows image: one box per image
  useEffect(() => { handle.current?.setDoudou(label === undefined ? undefined : { label, image, box }) }, [label, image]) // eslint-disable-line react-hooks/exhaustive-deps

  return <div className="scene" ref={host} />
}
