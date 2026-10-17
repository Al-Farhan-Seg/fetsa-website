// Finds a free TCP port, so a verify script never collides with a dev server left running.
import { createServer } from 'node:net'

const isFree = (port) =>
  new Promise((resolve) => {
    const probe = createServer()
    probe.once('error', () => {
      resolve(false)
    })
    probe.listen(port, () => {
      probe.close(() => {
        resolve(true)
      })
    })
  })

/** The first free port at or after `start`. */
export async function freePort(start) {
  for (let port = start; port < start + 50; port += 1) {
    if (await isFree(port)) return port
  }
  throw new Error(`No free port from ${String(start)} to ${String(start + 49)}`)
}
