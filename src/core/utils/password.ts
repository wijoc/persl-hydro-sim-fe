const LOWERCASE = 'abcdefghijkmnopqrstuvwxyz'
const UPPERCASE = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
const DIGITS = '23456789'
const SYMBOLS = '!@#$%^&*-_=+?'

/** Random whole number from 0 up to (excluding) max */
const randomIndex = (max: number): number => {
  const values = new Uint32Array(1)
  crypto.getRandomValues(values)
  return (values[0] as number) % max
}

const randomCharacter = (characters: string): string => {
  return characters.charAt(randomIndex(characters.length))
}

/**
 * Random password with : at least one lowercase, uppercase, digit and symbol.
 * Look-alike characters (l, I, O, 0, 1) are excluded so it can be read out or typed over.
 */
export const generatePassword = (length = 16): string => {
  const allCharacters = LOWERCASE + UPPERCASE + DIGITS + SYMBOLS

  const characters: string[] = [
    randomCharacter(LOWERCASE),
    randomCharacter(UPPERCASE),
    randomCharacter(DIGITS),
    randomCharacter(SYMBOLS),
  ]
  while (characters.length < length) {
    characters.push(randomCharacter(allCharacters))
  }

  /** Shuffle (Fisher-Yates), so the required characters are not always at the start */
  for (let index = characters.length - 1; index > 0; index--) {
    const swapIndex = randomIndex(index + 1)
    const current = characters[index] as string
    characters[index] = characters[swapIndex] as string
    characters[swapIndex] = current
  }

  return characters.join('')
}
