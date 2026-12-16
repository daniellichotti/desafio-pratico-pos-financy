import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { getApp, gql, registerUser } from './helpers'

// PNG 1x1 transparente
const PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

const UPDATE_AVATAR = `
  mutation UpdateAvatar($image: String!) {
    updateAvatar(image: $image) { id avatarUrl }
  }
`

const REMOVE_AVATAR = `
  mutation RemoveAvatar {
    removeAvatar { id avatarUrl }
  }
`

const avatarFile = (avatarUrl: string) =>
  path.resolve('test-uploads', 'avatars', path.basename(avatarUrl))

describe('avatar', () => {
  it('envia o avatar, salva em disco e serve a imagem', async () => {
    const { token } = await registerUser()
    const res = await gql(UPDATE_AVATAR, { image: PNG_DATA_URL }, token)
    const { avatarUrl } = res.data.updateAvatar

    expect(avatarUrl).toMatch(/^\/uploads\/avatars\/.+\.png$/)
    expect(existsSync(avatarFile(avatarUrl))).toBe(true)

    const image = await request(await getApp()).get(avatarUrl)
    expect(image.status).toBe(200)
    expect(image.headers['content-type']).toBe('image/png')
  })

  it('troca o avatar removendo o arquivo anterior', async () => {
    const { token } = await registerUser()
    const first = await gql(UPDATE_AVATAR, { image: PNG_DATA_URL }, token)
    const second = await gql(UPDATE_AVATAR, { image: PNG_DATA_URL }, token)

    const oldUrl = first.data.updateAvatar.avatarUrl
    const newUrl = second.data.updateAvatar.avatarUrl
    expect(newUrl).not.toBe(oldUrl)
    expect(existsSync(avatarFile(oldUrl))).toBe(false)
    expect(existsSync(avatarFile(newUrl))).toBe(true)
  })

  it('recusa arquivos que não são imagem', async () => {
    const { token } = await registerUser()
    const res = await gql(
      UPDATE_AVATAR,
      { image: 'data:text/plain;base64,b2zDoQ==' },
      token
    )

    expect(res.errors?.[0]?.message).toBe('Envie uma imagem PNG, JPG ou WEBP!')
  })

  it('remove o avatar', async () => {
    const { token } = await registerUser()
    const upload = await gql(UPDATE_AVATAR, { image: PNG_DATA_URL }, token)
    const { avatarUrl } = upload.data.updateAvatar

    const res = await gql(REMOVE_AVATAR, {}, token)

    expect(res.data.removeAvatar.avatarUrl).toBeNull()
    expect(existsSync(avatarFile(avatarUrl))).toBe(false)
  })

  it('exige autenticação', async () => {
    const res = await gql(UPDATE_AVATAR, { image: PNG_DATA_URL })

    expect(res.errors?.[0]?.message).toBe('Usuário não autenticado!')
  })
})
