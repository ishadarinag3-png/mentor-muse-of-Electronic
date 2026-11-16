// src/lib/workbench/math/complex.ts

export class Complex {
  public real: number;
  public imag: number;

  constructor(real: number, imag: number = 0) {
    this.real = isNaN(real) ? 0 : real;
    this.imag = isNaN(imag) ? 0 : imag;
  }

  static fromPolar(magnitude: number, phaseRadians: number): Complex {
    return new Complex(
      magnitude * Math.cos(phaseRadians),
      magnitude * Math.sin(phaseRadians)
    );
  }

  static fromPolarDeg(magnitude: number, phaseDegrees: number): Complex {
    const rad = (phaseDegrees * Math.PI) / 180;
    return Complex.fromPolar(magnitude, rad);
  }

  get magnitude(): number {
    return Math.hypot(this.real, this.imag);
  }

  get phaseRad(): number {
    return Math.atan2(this.imag, this.real);
  }

  get phaseDeg(): number {
    return (this.phaseRad * 180) / Math.PI;
  }

  add(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.real + other, this.imag);
    }
    return new Complex(this.real + other.real, this.imag + other.imag);
  }

  sub(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.real - other, this.imag);
    }
    return new Complex(this.real - other.real, this.imag - other.imag);
  }

  mul(other: Complex | number): Complex {
    if (typeof other === 'number') {
      return new Complex(this.real * other, this.imag * other);
    }
    // (a + jb)(c + jd) = (ac - bd) + j(ad + bc)
    return new Complex(
      this.real * other.real - this.imag * other.imag,
      this.real * other.imag + this.imag * other.real
    );
  }

  div(other: Complex | number): Complex {
    if (typeof other === 'number') {
      if (other === 0) throw new Error('DIVISION_BY_ZERO');
      return new Complex(this.real / other, this.imag / other);
    }
    const denom = other.real * other.real + other.imag * other.imag;
    if (denom === 0) throw new Error('DIVISION_BY_ZERO');
    return new Complex(
      (this.real * other.real + this.imag * other.imag) / denom,
      (this.imag * other.real - this.real * other.imag) / denom
    );
  }

  reciprocal(): Complex {
    const denom = this.real * this.real + this.imag * this.imag;
    if (denom === 0) throw new Error('DIVISION_BY_ZERO');
    return new Complex(this.real / denom, -this.imag / denom);
  }

  conjugate(): Complex {
    return new Complex(this.real, -this.imag);
  }

  parallel(other: Complex): Complex {
    // Z1 || Z2 = (Z1 * Z2) / (Z1 + Z2)
    const sum = this.add(other);
    if (sum.magnitude < 1e-15) throw new Error('SINGULAR_PARALLEL_IMPEDANCE');
    return this.mul(other).div(sum);
  }

  toString(sigFigs: number = 3): string {
    const r = Number(this.real.toPrecision(sigFigs));
    const i = Number(Math.abs(this.imag).toPrecision(sigFigs));
    const sign = this.imag >= 0 ? '+' : '-';
    return `${r} ${sign} j${i}`;
  }

  toPolarString(sigFigs: number = 3): string {
    const mag = Number(this.magnitude.toPrecision(sigFigs));
    const deg = Number(this.phaseDeg.toPrecision(sigFigs));
    return `${mag} ∠ ${deg}°`;
  }
}
