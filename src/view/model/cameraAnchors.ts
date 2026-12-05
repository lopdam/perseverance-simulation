import { Box3, Matrix4, type Object3D, Vector3 } from 'three'

export type Anchor = [number, number, number]

export const cameraAnchors = (root: Object3D, nodeNames: readonly string[]): Anchor[] => {
  root.updateMatrixWorld(true)
  const toParent = root.parent ? root.parent.matrixWorld.clone().invert() : new Matrix4()
  return nodeNames.map((name) => {
    const node = root.getObjectByName(name)
    if (!node) throw new Error(`Rover model has no "${name}" node`)
    const { x, y, z } = new Box3().setFromObject(node).getCenter(new Vector3()).applyMatrix4(toParent)
    return [x, y, z]
  })
}
