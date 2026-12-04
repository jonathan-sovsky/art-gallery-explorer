import { useEffect, useRef } from 'react'
import { CloseIcon } from './Icons'

export default function Lightbox({ src, alt, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <button ref={closeRef} type="button" className="lightbox__close" aria-label="Close" onClick={onClose}>
        <CloseIcon width={28} height={28} />
      </button>
      <img className="lightbox__image" src={src} alt={alt} onClick={(event) => event.stopPropagation()} />
    </div>
  )
}
