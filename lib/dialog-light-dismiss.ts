import type { RefObject } from 'react'

/**
 * Fallback light-dismiss for <dialog closedby="any"> in browsers without closedBy support (e.g., Safari).
 * Checks pointerdown and pointerup coordinates against the dialog bounding rect so clicks on dialog
 * padding or text-selection drags ending on the backdrop do not dismiss the dialog.
 */
export function bindDialogLightDismiss(
  dialog: HTMLDialogElement,
  onDismiss: () => void
): () => void {
  if ('closedBy' in HTMLDialogElement.prototype) {
    return () => {}
  }

  let pressedOutside = false

  const isOutside = (event: PointerEvent) => {
    const rect = dialog.getBoundingClientRect()
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
  }

  const onPointerDown = (event: PointerEvent) => {
    pressedOutside = isOutside(event)
  }

  const onPointerUp = (event: PointerEvent) => {
    if (pressedOutside && isOutside(event)) {
      onDismiss()
    }
    pressedOutside = false
  }

  dialog.addEventListener('pointerdown', onPointerDown)
  dialog.addEventListener('pointerup', onPointerUp)

  return () => {
    dialog.removeEventListener('pointerdown', onPointerDown)
    dialog.removeEventListener('pointerup', onPointerUp)
  }
}

export function attachDialogFocusRestore(returnFocusRef?: RefObject<HTMLElement | null>) {
  returnFocusRef?.current?.focus()
}
