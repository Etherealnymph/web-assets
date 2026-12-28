/* Public HUST scene decoder. Source XYZ (Z up) becomes Three.js X, Z, -Y.
 * Adapted geometry and samples © WangXizhe-dev, CC BY 4.0. See NOTICE.md.
 */
function unpackHust(input, emit) {
  const dv = new DataView(input),
    n = dv.getUint32(0, true)
  let b = 4
  for (let chunk = 0; chunk < n; chunk++) {
    const count = dv.getUint32(b, true),
      size = dv.getUint32(b + 4, true),
      water = dv.getUint32(b + 8, true)
    const p = new Float32Array(count * 3),
      a = new Uint8Array(count * 4),
      ix = new Uint16Array(size)
    for (let k = 0; k < 3; k++) {
      const plane = new Uint16Array(input, b + 40 + 2 * k * count, count)
      const low = dv.getFloat32(b + 16 + k * 4, true),
        step = dv.getFloat32(b + 28 + k * 4, true)
      const sign = k === 1 ? -1 : 1
      for (let j = 0, m = k === 0 ? 0 : k === 1 ? 2 : 1, q = 0; j < count; j++, m += 3) {
        q = (q + plane[j]) & 65535
        p[m] = sign * (low + q * step)
      }
    }
    b += 40 + 6 * count
    const value = new Uint8Array(input, b, count * 4)
    for (let j = 0, k = 0; j < count; j++, k += 4) {
      a[k] = value[j + count * 2]
      a[k + 1] = value[j + count]
      a[k + 2] = value[j]
      a[k + 3] = value[j + 3 * count]
    }
    b += 4 * count
    const source = new Uint16Array(input, b, size)
    for (let j = 0, index = 0; j < size; j++) ix[j] = index = (index + source[j]) & 65535
    b += 2 * size
    emit(p, a, ix, water)
  }
  if (b !== input.byteLength) throw Error('场景数据不完整')
}
if (typeof module !== 'undefined') module.exports = unpackHust
