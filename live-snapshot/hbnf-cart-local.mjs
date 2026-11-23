export const LOCAL_CONTROL_ORIGIN = '';
export class LocalOwnerControl {
  constructor(o) { this.o = o || {}; }
  supports() { return false; }
  snapshot() { return null; }
  connect() { return Promise.reject(new Error('local control unavailable')); }
  command() { return Promise.reject(new Error('local control unavailable')); }
  revoke() { return Promise.resolve(); }
  disconnectTransport() {}
}
