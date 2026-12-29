/* 沙河学术报告厅。会议桌、席位和屏幕为参观布置。 */
;(() => {
  function forum(H, B, F) {
    const { PI, bay, projector } = Campus
    const white = 0xf0e8de,
      ash = 0xb8afa6,
      wood = 0x6c3d2d,
      trim = 0x9a6443,
      ink = 0x283038,
      carpet = 0x485363
    const sides = [-1, 1]
    H.readers = []
    F.rect(0, 1.22, 15.484, 20.788, 'paved')
    // Light cove and a low rail give the meeting room a different scale
    // from the large tiered halls.
    B.box(0, -0.114, 1.212, 15.816, 0.229, 21.268, carpet, 209)
    B.box(0, 5.197, 1.212, 15.972, 0.263, 21.197, 0xeae8e1)
    B.box(0, 4.863, 0.857, 10.613, 0.152, 15.672, white)
    B.box(0, 4.768, 1.138, 9.852, 0.077, 14.383, 0xffefd3, 201)
    for (let s of sides) {
      const f = bay({ B }, s * 7.824, 1.209, s * PI * 0.5)
      f.box(0, 2.538, 0, 21.223, 5.229, 0.191, 0xdcd7cd)
      f.box(0, 0.507, 0.095, 21.135, 0.988, 0.126, wood, 203)
      f.box(0, 4.582, 1.29, 21.133, 0.69, 2.516, white)
      f.box(0, 4.911, 2.53, 21.143, 0.19, 0.126, white, 214)
      for (let i = -2; i <= 2; i++) {
        const u = i * 3.626
        f.box(u, 2.615, 0.16, 2.439, 3.131, 0.198, 0x948b7d, 203)
        f.box(u, 2.629, 0.292, 2.349, 2.989, 0.16, 0xc8d3ce, 211)
        for (let t of sides) {
          f.box(u + t * 0.602, 2.637, 0.396, 0.04, 2.981, 0.085, 0x817c75)
          for (let a = 0; a < 6; a++)
            f.box(
              u + t * (1.104 + 0.114 * a),
              2.331,
              0.437 + 0.123 * (a % 2),
              0.144,
              3.907,
              0.117,
              a % 2 ? 0x637486 : 0x515d6a,
              210,
            )
        }
        f.box(u, 2.352, 0.39, 2.291, 0.061, 0.085, ash)
        f.col(u, 1.361, 4.177, 4.349, 0.112, 0xffdfb0, 214)
      }
      B.box(0, 2.411, s * 10.594 + 1.173, 15.89, 5.302, 0.431, 0xdfdad1)
    }
    const exit = bay({ B }, 0, 11.446, PI)
    exit.box(0, 1.681, 0, 2.396, 3.419, 0.23, wood, 203)
    for (let s of sides) {
      exit.box(0.559 * s, 1.627, 0.117, 1.038, 3.211, 0.07, 0x936646, 203)
      exit.box(0.131 * s, 1.373, 0.201, 0.058, 0.666, 0.082, 0xe1c296)
    }
    exit.box(0, 3.706, 0, 0.928, 0.309, 0.096, 0x1a664b)
    exit.sign('出口', 0, 3.706, 0.086, 0.574, 0.213, '#e4ffde', '', 0, 'sans')
    B.box(0, 2.512, -9.039, 7.548, 3.715, 0.349, ink)
    projector(H, 0, 2.498, -8.847, 7.211)
    const chair = (x, z, angle) => {
      const f = bay({ B }, x, z, angle)
      f.col(0, 0, 0.028, 0.114, 0.267, ink, 207)
      f.col(0, 0, 0.101, 0.413, 0.05, 0x858983, 207)
      f.box(0, 0.468, 0, 0.576, 0.152, 0.503, 0x414957, 215)
      f.box(0, 0.775, 0.21, 0.598, 0.65, 0.159, 0x343d4c, 215)
      f.box(0, 1.099, 0.206, 0.494, 0.128, 0.161, 0x3b4b5f, 215)
      for (const s of sides) f.box(0.291 * s, 0.739, 0.05, 0.049, 0.069, 0.436, 0x404654)
      H.seats.push([x, z, 0, 0])
    }
    for (let s of sides) {
      const b = bay({ B, F }, s * 2.387, 0.511, s * PI * 0.5)
      b.box(0, 0.794, 0, 13.632, 0.089, 1.414, wood, 203)
      b.box(0, 0.443, 0.573, 13.461, 0.671, 0.106, 0xbcaf9e)
      b.box(0, 0.397, -0.41, 13.39, 0.717, 0.149, trim, 203)
      b.fill(0, -0.398, 13.61, 2.338)
      for (let j = -4; j <= 4; j++) {
        const u = j * 1.466
        b.box(u, 0.856, -0.204, 0.464, 0.026, 0.316, white)
        b.box(u - 0.291, 0.916, 0.294, 0.257, 0.124, 0.071, 0xdbc2a7)
        b.col(u + 0.434, 0.014, 0.846, 1.003, 0.065, white)
        b.col(u + 0.434, 0.014, 1.002, 1.043, 0.072, ash)
        b.rod([u - 0.432, 0.84, 0.274], [u - 0.432, 1.13, -0.009], 0.015, ink)
        b.box(u - 0.432, 1.141, -0.033, 0.033, 0.044, 0.106, ink)
        chair(...b.point(u, -1.112), -s * PI * 0.5)
      }
      const bank = bay({ B, F }, s * 6.016, 0.259, s * PI * 0.5)
      for (let j = -6; j <= 6; j++) {
        const u = j * 1.081
        chair(...bank.point(u, 0), -s * PI * 0.5)
      }
      bank.fill(0, 0, 14.138, 0.718)
    }
  }
  Campus.venues = {
    187759167: {
      key: 'forum',
      build: forum,
      title: '学术会议室',
      hint: '选座看沙河校园导览，点屏幕换页，按 M 查看景点',
    },
  }
})()
