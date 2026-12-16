import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? 'uploads')

const AVATAR_DIR = path.join(UPLOAD_DIR, 'avatars')
const MAX_AVATAR_SIZE = 2 * 1024 * 1024 // 2 MB

const EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
}

// Recebe a imagem como data URL (data:image/png;base64,...) e salva em disco
export const saveAvatar = async (dataUrl: string, userId: string) => {
  const match = /^data:(image\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl)
  const extension = match && EXTENSIONS[match[1]]
  if (!match || !extension) {
    throw new Error('Envie uma imagem PNG, JPG ou WEBP!')
  }

  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > MAX_AVATAR_SIZE) {
    throw new Error('A imagem deve ter no máximo 2 MB!')
  }

  await mkdir(AVATAR_DIR, { recursive: true })
  const filename = `${userId}-${randomUUID()}.${extension}`
  await writeFile(path.join(AVATAR_DIR, filename), buffer)

  return `/uploads/avatars/${filename}`
}

export const deleteAvatar = async (avatarUrl: string | null | undefined) => {
  if (!avatarUrl) return
  // usa só o nome do arquivo para nunca sair da pasta de avatares
  const filename = path.basename(avatarUrl)
  await unlink(path.join(AVATAR_DIR, filename)).catch(() => undefined)
}
