import jwt from 'jsonwebtoken'
import crypto from 'crypto'

const JWT_SECRET = process.env.JWT_SECRET!
const JWT_EXPIRES_IN = '5m' // 5 minutes

export interface NinjaTokenPayload {
  iss: string
  dom: string // domain
  pfx: string // path prefix
  uah: string // UA hash
  iat: number
  exp: number
}

export interface ClientProof {
  path: string
  t: number // timestamp
  s: string // signals hash
  h: string // rolling hash
}

export function createUAHash(userAgent: string): string {
  return crypto.createHash('sha256').update(userAgent).digest('hex').slice(0, 8)
}

export function signNinjaToken(
  domain: string,
  pathPrefix: string,
  userAgent: string
): string {
  const uah = createUAHash(userAgent)
  
  const payload: NinjaTokenPayload = {
    iss: 'aininja',
    dom: domain,
    pfx: pathPrefix,
    uah,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 300, // 5 minutes
  }

  return jwt.sign(payload, JWT_SECRET, { algorithm: 'HS256' })
}

export function verifyNinjaToken(
  token: string,
  domain: string,
  pathPrefix: string,
  userAgent: string
): NinjaTokenPayload | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] }) as NinjaTokenPayload
    
    // Verify domain binding
    if (payload.dom !== domain) return null
    
    // Verify path prefix binding
    if (payload.pfx !== pathPrefix) return null
    
    // Verify UA hash binding
    const expectedUAH = createUAHash(userAgent)
    if (payload.uah !== expectedUAH) return null
    
    return payload
  } catch {
    return null
  }
}

export function createRollingHash(proof: Omit<ClientProof, 'h'>): string {
  const data = `${proof.path}:${proof.t}:${proof.s}`
  return crypto.createHash('sha256').update(data).digest('hex').slice(0, 16)
}

export function verifyProofIntegrity(proof: ClientProof): boolean {
  const expectedHash = createRollingHash({
    path: proof.path,
    t: proof.t,
    s: proof.s,
  })
  
  return proof.h === expectedHash
}

export function isProofFresh(timestamp: number, maxAgeSeconds: number = 15): boolean {
  const now = Date.now()
  const age = now - timestamp
  return age >= 0 && age <= maxAgeSeconds * 1000
}
