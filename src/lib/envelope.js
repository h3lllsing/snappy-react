// API detail responses use { data: {...} }. Keep the viewer pointed at the
// document itself, while still accepting a bare object from legacy endpoints.
export function unwrapDoc(payload) {
  if (
    payload !== null
    && typeof payload === 'object'
    && Object.prototype.hasOwnProperty.call(payload, 'data')
  ) {
    return payload.data
  }

  return payload
}
