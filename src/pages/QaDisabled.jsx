// Build-time stub used when VITE_QA is not 'true'. Keeping the QA page
// modules out of the graph is what makes the production QA chunk count zero.
export default function QaDisabled() {
  return null
}
