// Letters, digits and symbols, without look-alikes (0/O, 1/l/I) so a person can read it out.
const CHARACTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?'

// A random password from the browser's secure random generator.
export function generatePassword(length = 16) {
  const values = crypto.getRandomValues(new Uint32Array(length))
  return Array.from(values, (v) => CHARACTERS[v % CHARACTERS.length]).join('')
}
