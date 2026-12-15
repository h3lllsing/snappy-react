// Every method talks to the live Laravel API through the shared http client.
import { http, unwrapList, setBearerToken } from './http'
import { unwrapDoc } from './envelope'

const list = async (fn) => unwrapList(await fn())
const get = async (path) => (await http.get(path)).data
const post = async (path, body) => (await http.post(path, body || {})).data
const put = async (path, body) => (await http.put(path, body || {})).data
const patch = async (path, body) => (await http.patch(path, body || {})).data
const remove = async (path) => (await http.delete(path)).data
const query = (params) => {
  const search = new URLSearchParams(params || {}).toString()
  return search ? `?${search}` : ''
}

export { setBearerToken }

// Shared by management screens so 404/409/422 produce real, readable toasts
// instead of silently accepting a local change.
export function describeApiError(err, fallback = 'The request could not be completed.') {
  if (err?.status === 404) return err.message || 'This record no longer exists. Refresh and try again.'
  if (err?.status === 409) return err.message || 'This record changed elsewhere. Refresh and retry.'
  if (err?.status === 422) {
    const fields = err.errors && typeof err.errors === 'object' ? Object.values(err.errors).flat().filter(Boolean) : []
    return fields.join(' ') || err.message || 'Please check the entered values.'
  }
  return err?.message || fallback
}

export const api = {
  me: async () => get('/user'),
  login: async ({ email, password }) => {
    const data = await post('/login', { email, password })
    if (data?.token) setBearerToken(data.token)
    return data
  },
  // MFA challenge: /login returns mfa_required + a short-lived challenge token.
  // Call setBearerToken(mfa_challenge) first, then verify below.
  mfaVerify: async (code) => {
    const data = await post('/mfa/verify', { code })
    if (data?.token) setBearerToken(data.token)
    return data
  },
  mfaRecovery: async (recoveryCode) => {
    const data = await post('/mfa/recovery', { recovery_code: recoveryCode })
    if (data?.token) setBearerToken(data.token)
    return data
  },
  mfaSetup: async () => post('/mfa/setup', {}),
  mfaEnable: async (code) => post('/mfa/enable', { code }),
  logout: async () => {
    try {
      return await post('/logout')
    } finally {
      setBearerToken(null)
    }
  },

  brands: async () => list(async () => get('/brands')),
  teams: async () => list(async () => get('/teams')),
  users: async () => list(async () => get('/users')),
  domains: async () => list(async () => get('/domains')),
  accounts: async () => list(async () => get('/email-accounts')),
  mails: async (params) => list(async () => get('/mails' + query(params))),
  notifications: async () => list(async () => get('/notifications')),
  activities: async () => list(async () => get('/activity-logs')),
  loginAudits: async () => list(async () => get('/login-audits')),
  failedJobs: async () => list(async () => get('/admin/jobs/failed')),
  imapStatus: async () => list(async () => get('/admin/imap-status')),
  dashboard: async () => get('/dashboard/stats'),

  domainAccess: async () => get('/domains/access'),
  discoverDomain: async (domain) => post('/domains/discover', { domain }),
  createDomain: async (data) => post('/domains', data),
  updateDomain: async (id, data) => patch(`/domains/${id}`, data),
  deleteDomain: async (id) => remove(`/domains/${id}`),
  restoreDomain: async (id) => post(`/domains/${id}/restore`),
  createBrand: async (data) => post('/brands', data),
  createTeam: async (data) => post('/teams', data),
  createUser: async (data) => post('/users', data),

  createAccount: async (data) => post('/email-accounts', data),
  updateAccount: async (id, data, updatedAt) =>
    put(`/email-accounts/${id}`, updatedAt ? { ...data, updated_at: updatedAt } : data),
  deleteAccount: async (id) => remove(`/email-accounts/${id}`),
  restoreAccount: async (id) => post(`/email-accounts/${id}/restore`),
  assignAccount: async (accountId, userId) =>
    patch(`/email-accounts/${accountId}/assign/${userId}`, { can_send: true, can_receive: true }),
  revokeAssignment: async (accountId, userId) =>
    remove(`/email-accounts/${accountId}/assign/${userId}`),
  syncAccount: async (id) => post(`/email-accounts/${id}/sync-now`),
  rediscover: async (id) => post(`/email-accounts/${id}/rediscover`),
  webmailToken: async (accountId) => post(`/email-accounts/${accountId}/webmail-token`),
  setDomainSync: async (id, payload) => patch(`/domains/${id}/sync`, payload),
  setAccountSync: async (id, payload) => patch(`/email-accounts/${id}/sync`, payload),
  autoAssignPreview: async (account) => post('/email-accounts/auto-assign-preview', account),

  markNotificationRead: async (id) => put(`/notifications/${id}/read`),
  markAllRead: async () => put('/notifications/read-all'),
  deleteNotification: async (id) => remove(`/notifications/${id}`),
  restoreNotification: async (id) => post(`/notifications/${id}/restore`),
  // Keyset poll: pass the opaque cursor and the page size as query params and
  // opt out of HTTP caching. The response envelope is returned untouched.
  notificationsPoll: async (cursor = null, opts = {}) => {
    const params = { limit: opts.limit ?? 50 }
    if (cursor !== null && cursor !== undefined && cursor !== '') params.cursor = cursor
    if (opts.after !== null && opts.after !== undefined && opts.after !== '') params.after = opts.after
    const { data } = await http.get('/notifications/poll', {
      params,
      headers: { 'Cache-Control': 'no-store', Pragma: 'no-cache' },
    })
    return data
  },

  changePassword: async (data) => post('/change-password', data),
  // Self-service profile updates never carry a role; use updateUser for admin edits.
  updateProfile: async (data) => patch('/profile', data),
  updateUser: async (id, data) => patch(`/users/${id}`, data),
  deleteUser: async (id) => remove(`/users/${id}`),
  suspendUser: async (id, payload) =>
    patch(`/users/${id}/suspend`, typeof payload === 'string' ? { reason: payload } : payload),
  unsuspendUser: async (id) => patch(`/users/${id}/unsuspend`),
  restoreUser: async (id) => patch(`/users/${id}/restore`),
  forceDeleteUser: async (id) => remove(`/users/${id}/force-delete`),

  addTeamMember: async (teamId, userId) => post(`/teams/${teamId}/members`, { user_id: userId }),
  removeTeamMember: async (teamId, userId) => remove(`/teams/${teamId}/members/${userId}`),
  updateAssignment: async (accountId, userId, payload) =>
    patch(`/email-accounts/${accountId}/assign/${userId}`, payload),

  opsSummary: async () => get('/ops/summary'),
  opsSyncRuns: async () => list(async () => get('/ops/sync-runs')),
  opsSyncRun: async (id) =>
    list(async () => get('/ops/sync-runs' + (id !== null && id !== undefined ? `?id=${encodeURIComponent(id)}` : ''))),
  opsMail: async (params) => list(async () => get('/ops/mail' + query(params))),
  opsMailDetail: async (id) => get(`/mails/${id}`),
  opsIssues: async () => list(async () => get('/ops/issues')),
  opsIssue: async (id) => get(`/ops/issues/${id}/timeline`),
  opsIssueTimeline: async (id) => get(`/ops/issues/${id}/timeline`),
  opsEvents: async () => list(async () => get('/ops/events')),
  qaChatFeed: async () => get('/qa/chat-feed'),
  opsStream: async (after) =>
    get('/ops/stream' + (after !== null && after !== undefined && after !== '' ? '?after=' + encodeURIComponent(after) : '')),
  opsMetrics: async () => get('/ops/metrics'),
  // Keep the { data, next_cursor } envelope intact so Mail Activity can page.
  mailActivity: async (params) => get('/webmail/activity-log' + query(params)),

  acknowledgeIssue: async (id, payload) => patch(`/ops/issues/${id}/ack`, payload),
  resolveIssue: async (id, payload) => patch(`/ops/issues/${id}/resolve`, payload),
  assignIssue: async (id, payload) => patch(`/ops/issues/${id}/assign`, payload),
  snoozeIssue: async (id, payload) => patch(`/ops/issues/${id}/snooze`, payload),
  startIssue: async (id) => patch(`/ops/issues/${id}/start`),
  closeIssue: async (id) => patch(`/ops/issues/${id}/close`),
  enterMaintenance: async (payload) => post('/ops/maintenance', { ...payload, enabled: true }),
  exitMaintenance: async () => post('/ops/maintenance', { enabled: false }),

  retryJob: async (id) => post(`/admin/jobs/failed/${id}/retry`),
  retryOpsJob: async (id) => post(`/admin/jobs/failed/${id}/retry`),
  // No backend cancellation route exists for a failed job; fetch the failed
  // job list so operators can act through the supported queue controls.
  cancelOpsJob: async () => list(async () => get('/admin/jobs/failed')),

  // Owner-only docs viewer. Path segments are encoded individually so nested
  // EVIDENCE files survive the "/" in the route parameter.
  qaDocs: async () => list(async () => get('/qa/docs')),
  qaDoc: async (path) => unwrapDoc(await get(`/qa/docs/${String(path).split('/').map(encodeURIComponent).join('/')}`)),
}

export default api
