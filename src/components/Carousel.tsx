import { useLayoutEffect, useRef, useState } from 'react'
import type { KeyboardEvent, TouchEvent } from 'react'
import type { Screenshot } from '../data/projects'
import { Icon } from './Icon'

const SWIPE_PX = 40

/** Arrow-key and swipe handlers shared by the inline carousel and the lightbox. */
function useStepHandlers(step: (delta: number) => void) {
  const start = useRef<{ x: number; y: number } | null>(null)
  return {
    onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      step(e.key === 'ArrowLeft' ? -1 : 1)
    },
    onTouchStart(e: TouchEvent) {
      start.current =
        e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null
    },
    onTouchEnd(e: TouchEvent) {
      if (!start.current) return
      const dx = e.changedTouches[0].clientX - start.current.x
      const dy = e.changedTouches[0].clientY - start.current.y
      start.current = null
      if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1)
    },
  }
}

interface Props {
  name: string
  shots: Screenshot[]
}

export function Carousel({ name, shots }: Props) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const step = (delta: number) => setIndex((i) => (i + delta + shots.length) % shots.length)
  const handlers = useStepHandlers(step)

  return (
    <div className="carousel">
      <div role="group" aria-label={`${name} screenshots`} {...handlers}>
        <div className="stage">
          {shots.map((shot, i) => (
            <img
              key={shot.src}
              src={shot.src}
              alt={i === index ? `${name}: ${shot.caption}` : ''}
              aria-hidden={i !== index}
              className={i === index ? 'is-active' : undefined}
              loading={i === index ? 'eager' : 'lazy'}
              width={1280}
              height={800}
              draggable={false}
            />
          ))}
          <button
            type="button"
            className="stage-open"
            onClick={() => setOpen(true)}
            aria-label={`Open fullscreen: ${shots[index].caption}`}
          >
            <span className="stage-expand">
              <Icon name="expand" size={16} />
            </span>
          </button>
          <button type="button" className="round prev" onClick={() => step(-1)} aria-label="Previous screenshot">
            <Icon name="left" />
          </button>
          <button type="button" className="round next" onClick={() => step(1)} aria-label="Next screenshot">
            <Icon name="right" />
          </button>
          <p className="caption" aria-live="polite">
            <span>{shots[index].caption}</span>
            <span className="mono">
              {index + 1}/{shots.length}
            </span>
          </p>
        </div>
        <div className="thumbs">
          {shots.map((shot, i) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show screenshot ${i + 1}: ${shot.caption}`}
              aria-current={i === index}
            >
              <img src={shot.src} alt="" width={1280} height={800} loading="lazy" />
            </button>
          ))}
        </div>
      </div>
      {open && (
        <Lightbox name={name} shots={shots} index={index} step={step} onClose={() => setOpen(false)} />
      )}
    </div>
  )
}

interface LightboxProps extends Props {
  index: number
  step: (delta: number) => void
  onClose: () => void
}

/** Native modal dialog: the browser supplies the focus trap, ESC, and focus return. */
function Lightbox({ name, shots, index, step, onClose }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const handlers = useStepHandlers(step)
  const shot = shots[index]

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    document.documentElement.classList.add('is-locked')
    return () => {
      document.documentElement.classList.remove('is-locked')
      dialog.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="lightbox"
      aria-label={`${name} screenshots, fullscreen`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (!(e.target as Element).closest('button, img, p')) onClose()
      }}
      {...handlers}
    >
      <div className="lightbox-bar">
        <strong>{name}</strong>
        <button type="button" className="round" onClick={onClose} aria-label="Close fullscreen" autoFocus>
          <Icon name="close" size={20} />
        </button>
      </div>
      <div className="lightbox-stage">
        <img src={shot.src} alt={`${name}: ${shot.caption}`} width={1280} height={800} loading="eager" />
      </div>
      <div className="lightbox-foot">
        <button type="button" className="round" onClick={() => step(-1)} aria-label="Previous screenshot">
          <Icon name="left" />
        </button>
        <p aria-live="polite">
          {shot.caption}
          <span className="mono">
            {index + 1} / {shots.length}
          </span>
        </p>
        <button type="button" className="round" onClick={() => step(1)} aria-label="Next screenshot">
          <Icon name="right" />
        </button>
      </div>
    </dialog>
  )
}
