export async function api(path, body, method = 'POST') {
  let res
  try {
    const options = {}
    if (body instanceof FormData) { options.method = method; options.body = body }
    else if (body !== undefined) { options.method = method; options.headers = {'Content-Type':'application/json'}; options.body = JSON.stringify(body) }
    else if (method !== 'GET') options.method = method
   res = await fetch(import.meta.env.VITE_API_URL + '/api' + path, options)
  } catch { throw new Error('Cannot reach the server. Is the Python backend running?') }
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error(typeof data?.detail === 'string' ? data.detail : 'Request failed. Check the backend terminal.')
  return data
}
