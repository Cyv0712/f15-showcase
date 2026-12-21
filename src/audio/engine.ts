import { sim } from '../lib/sim'

/**
 * Synthesised jet engine: a low rumble from filtered brown noise, a turbine whine from
 * detuned oscillators, and an afterburner roar that opens the noise filter.
 * Nothing is loaded from the network. Starts only after a user gesture.
 */
export class EngineSound {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private rumbleFilter: BiquadFilterNode | null = null
  private roarGain: GainNode | null = null
  private roarFilter: BiquadFilterNode | null = null
  private whineGain: GainNode | null = null
  private oscs: OscillatorNode[] = []
  private raf = 0

  async start() {
    if (this.ctx) {
      await this.ctx.resume()
      this.fade(0.55)
      return
    }
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    this.ctx = ctx

    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.master = master

    // brown noise buffer
    const len = ctx.sampleRate * 3
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.2
    }
    const noise = ctx.createBufferSource()
    noise.buffer = buf
    noise.loop = true

    const rumbleFilter = ctx.createBiquadFilter()
    rumbleFilter.type = 'lowpass'
    rumbleFilter.frequency.value = 180
    const rumbleGain = ctx.createGain()
    rumbleGain.gain.value = 0.9
    noise.connect(rumbleFilter).connect(rumbleGain).connect(master)
    this.rumbleFilter = rumbleFilter

    const roarFilter = ctx.createBiquadFilter()
    roarFilter.type = 'bandpass'
    roarFilter.frequency.value = 500
    roarFilter.Q.value = 0.6
    const roarGain = ctx.createGain()
    roarGain.gain.value = 0
    noise.connect(roarFilter).connect(roarGain).connect(master)
    this.roarFilter = roarFilter
    this.roarGain = roarGain

    const whineGain = ctx.createGain()
    whineGain.gain.value = 0.02
    const whineFilter = ctx.createBiquadFilter()
    whineFilter.type = 'bandpass'
    whineFilter.frequency.value = 2400
    whineFilter.Q.value = 4
    for (const detune of [-8, 7]) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = 1900
      o.detune.value = detune
      o.connect(whineFilter)
      o.start()
      this.oscs.push(o)
    }
    whineFilter.connect(whineGain).connect(master)
    this.whineGain = whineGain

    noise.start()
    this.fade(0.55)
    this.loop()
  }

  private fade(to: number) {
    if (!this.ctx || !this.master) return
    const t = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(t)
    this.master.gain.setTargetAtTime(to, t, 0.4)
  }

  private loop = () => {
    const ctx = this.ctx
    if (ctx && this.rumbleFilter && this.roarGain && this.roarFilter && this.whineGain) {
      const p = sim.params
      const t = ctx.currentTime
      const ab = p.afterburner
      const rush = Math.min(1, Math.abs(sim.scrollVelocity) / 3000)
      this.rumbleFilter.frequency.setTargetAtTime(140 + ab * 220 + rush * 120, t, 0.15)
      this.roarGain.gain.setTargetAtTime(ab * 0.32 + p.vapor * 0.15 + rush * 0.12, t, 0.15)
      this.roarFilter.frequency.setTargetAtTime(380 + ab * 700 + p.speed * 60, t, 0.2)
      this.whineGain.gain.setTargetAtTime(0.012 + (1 - ab) * 0.02, t, 0.3)
      for (const o of this.oscs) o.frequency.setTargetAtTime(1700 + p.speed * 90 + ab * 300, t, 0.3)
    }
    this.raf = requestAnimationFrame(this.loop)
  }

  stop() {
    this.fade(0)
    window.setTimeout(() => this.ctx?.suspend(), 600)
  }

  dispose() {
    cancelAnimationFrame(this.raf)
    this.ctx?.close()
    this.ctx = null
  }
}

export const engineSound = new EngineSound()
