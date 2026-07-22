import { useCallback, useEffect, useState } from 'react'

// Small data-fetching helper: runs `fn` on mount (and whenever `deps` change),
// tracking loading/error/data so pages don't hand-roll the same useState +
// useEffect boilerplate. `reload` re-runs the fetch; `setData` allows optimistic
// local updates. `data` stays null until the first successful load.
//
// Pass the real inputs your `fn` closes over in `deps` (same rules as useEffect).
export function useApi(fn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const reload = useCallback(() => {
    setLoading(true)
    return fn()
      .then((d) => { setData(d); setError(null); return d })
      .catch((e) => { setError(e); return undefined })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  useEffect(() => { reload() }, [reload])

  return { data, loading, error, reload, setData }
}
