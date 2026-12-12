export async function storyRequest<T>(
  path: string,
  data?: unknown,
): Promise<T> {
  const response = await fetch(
    '/api/stories' + path,
    data === undefined
      ? {}
      : {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(data),
        },
  )
  const value = await response.json()
  if (!response.ok) throw Error(value.error || 'Serveur indisponible.')
  return value
}
