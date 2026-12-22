/** Entrée valide d’abord la composition du clavier, puis peut envoyer la réponse. */
export function preventSubmitWhileComposing(event: {
  isComposing: boolean
  keyCode: number
  preventDefault: () => void
}) {
  // Certains claviers annoncent encore le code IME 229 lorsque isComposing est faux.
  if (event.isComposing || event.keyCode === 229) event.preventDefault()
}
