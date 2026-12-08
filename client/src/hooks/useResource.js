import { useEffect, useState } from 'react'

export default function useResource(loader, dependencies = []) {
  const [state, setState] = useState({ data: null, requestKey: null, error: null })
  const [version, setVersion] = useState(0)
  const key = JSON.stringify(dependencies)
  const requestKey = key + ':' + version

  useEffect(() => {
    let active = true
    loader().then(data => { if (active) setState({ data, requestKey, error: null }) })
      .catch(error => { if (active) setState({ data: null, requestKey, error: error.userMessage || 'Data tidak dapat dimuat.' }) })
    return () => { active = false }
    // key captures the request parameters to avoid refetches from new object identities.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  const loading = state.requestKey !== requestKey
  return { data: loading ? null : state.data, error: loading ? null : state.error, loading, reload: () => setVersion(value => value + 1) }
}
