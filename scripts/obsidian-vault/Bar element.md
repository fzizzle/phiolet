# Bar element

#fem #mechanics

A two-node bar carries **axial load** with *linear* displacement and ==uniform strain along the element==. See [[Global assembly]], [[Euler-Bernoulli beam]], and [MIT OpenCourseWare](https://ocw.mit.edu/).

## Local stiffness

Axial stiffness $k = \frac{EA}{L}$ maps nodal forces via $\mathbf{k}_e \mathbf{u}_e = \mathbf{f}_e$, computed by `Bar.stiffness()`.

> [!note] Rigid-body mode
> The matrix $\mathbf{k}_e$ has rank 1 until [[Boundary conditions]] remove translation.

### Implementation

```python
from dataclasses import dataclass
import numpy as np

# Stiffness of a 2-node bar element. E in Pa, A in m², L in m.
@dataclass(frozen=True)
class Bar:
    E: float = 210e9
    A: float = 4.0e-4
    L: float = 1.5

    def stiffness(self) -> np.ndarray:
        """Return the 2×2 local stiffness matrix."""
        k = self.E * self.A / self.L
        return k * np.array([[1, -1], [-1, 1]])
```

#### Reference parameters

| Symbol | Quantity | Typical steel value |
| --- | --- | --- |
| $E$ | Young's modulus | `210e9` Pa |
| $A$ | Cross-sectional area | `4.0e-4` m² |
| $L$ | Element length | `1.5` m |

> Check the units before trusting a stiffness value: a bar gives N/m, not Pa.

### Study checklist

- [x] Derive `stiffness()` from [[Shape functions]] via virtual work
- [ ] Verify reaction forces for a stepped rod under end load
