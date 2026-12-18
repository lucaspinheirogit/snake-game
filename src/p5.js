// Build a slim p5 with only the modules this 2D game uses (instead of the
// full ~1.2 MB bundle that includes WebGL, shaders, sound helpers, etc.).
import p5 from 'p5/core'
import color from 'p5/color'
import math from 'p5/math'
import shape from 'p5/shape'
import type from 'p5/type'

shape(p5)
color(p5)
math(p5)
type(p5)

export default p5
