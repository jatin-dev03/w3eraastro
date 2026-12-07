'use client'

import { createContext, useContext } from 'react'
import { clock } from './clock'

export class StagePlayback {
  private _paused = false
  private listeners = new Set<(paused: boolean) => void>()

  get paused() {
    return this._paused
  }

  now() {
    return clock.now()
  }

  setPaused(paused: boolean) {
    if (this._paused === paused) return
    this._paused = paused
    for (const listener of Array.from(this.listeners)) listener(paused)
  }

  private subscribe(listener: (paused: boolean) => void) {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  waitUntilResumed(signal: AbortSignal): Promise<boolean> {
    if (signal.aborted) return Promise.resolve(false)
    if (!this._paused) return Promise.resolve(true)
    return new Promise<boolean>((resolve) => {
      let finished = false
      const finish = (active: boolean) => {
        if (finished) return
        finished = true
        unsubscribe()
        signal.removeEventListener('abort', abort)
        resolve(active)
      }
      const abort = () => finish(false)
      const unsubscribe = this.subscribe((paused) => {
        if (!paused) finish(true)
      })
      signal.addEventListener('abort', abort, { once: true })
    })
  }

  frame(signal: AbortSignal): Promise<boolean> {
    if (signal.aborted) return Promise.resolve(false)
    return this.waitUntilResumed(signal).then(async (active): Promise<boolean> => {
      if (!active) return false
      if (signal.aborted) return false
      return new Promise<boolean>((resolve) => {
        let finished = false
        let id = 0
        const finish = (value: boolean) => {
          if (finished) return
          finished = true
          unsubscribePause()
          signal.removeEventListener('abort', abort)
          resolve(value)
        }
        const abort = () => {
          clock.cancelRaf(id)
          finish(false)
        }
        const unsubscribePause = this.subscribe((paused) => {
          if (paused) {
            clock.cancelRaf(id)
            finish(false)
          }
        })
        signal.addEventListener('abort', abort, { once: true })
        id = clock.raf(() => {
          if (signal.aborted) return finish(false)
          if (this._paused) return finish(false)
          finish(true)
        })
      }).then((active) => {
        if (!active) {
          if (signal.aborted) return false
          return this.frame(signal)
        }
        return true
      })
    })
  }

  wait(ms: number, signal: AbortSignal): Promise<boolean> {
    if (signal.aborted) return Promise.resolve(false)
    const duration = Math.max(0, ms)
    return this.waitUntilResumed(signal).then(async (active): Promise<boolean> => {
      if (!active) return false
      if (duration === 0) return true
      const remaining = { value: duration }
      const run = (): Promise<boolean> => {
        if (signal.aborted) return Promise.resolve(false)
        const start = this.now()
        let last = start
        return new Promise<boolean>((resolve) => {
          let finished = false
          let id = 0
          const finish = (value: boolean) => {
            if (finished) return
            finished = true
            unsubscribePause()
            signal.removeEventListener('abort', abort)
            resolve(value)
          }
          const abort = () => {
            clock.cancelRaf(id)
            finish(false)
          }
          const unsubscribePause = this.subscribe((paused) => {
            if (paused) {
              clock.cancelRaf(id)
              finish(false)
            }
          })
          const step = () => {
            if (signal.aborted) return finish(false)
            if (this._paused) return finish(false)
            const now = this.now()
            remaining.value -= Math.max(0, now - last)
            last = now
            if (remaining.value <= 0) return finish(true)
            id = clock.raf(step)
          }
          signal.addEventListener('abort', abort, { once: true })
          id = clock.raf(step)
        }).then(async (completed): Promise<boolean> => {
          if (completed || signal.aborted) return completed
          if (await this.waitUntilResumed(signal)) return run()
          return false
        })
      }
      return run()
    })
  }
}

export const StagePlaybackContext = createContext<StagePlayback | null>(null)

export function useStagePlayback() {
  return useContext(StagePlaybackContext)
}
