import { describe, expect, it } from 'vitest'
import request from 'supertest'
import { REGISTER, getApp, gql, registerUser } from './helpers'

const LOGIN = `
  mutation Login($data: LoginInput!) {
    login(data: $data) {
      token
      user { id email }
    }
  }
`

const ME = `
  query Me {
    me { id name email }
  }
`

const UPDATE_USER = `
  mutation UpdateUser($data: UpdateUserInput!) {
    updateUser(data: $data) { id name }
  }
`

describe('auth', () => {
  it('cria uma conta e retorna token e usuário', async () => {
    const { token, user } = await registerUser('Ana@Teste.com ')

    expect(token).toEqual(expect.any(String))
    expect(user).toMatchObject({ name: 'Ana Teste', email: 'ana@teste.com' })
  })

  it('não expõe a senha no schema', async () => {
    const res = await gql(
      `mutation { register(data: { name: "Ana", email: "a@teste.com", password: "12345678" }) { user { password } } }`
    )

    expect(res.errors?.[0]?.message).toContain('password')
  })

  it('não permite e-mail duplicado', async () => {
    await registerUser()
    const res = await gql(REGISTER, {
      data: { name: 'Outra', email: 'ana@teste.com', password: '12345678' },
    })

    expect(res.errors?.[0]?.message).toBe('E-mail já cadastrado!')
  })

  it('exige senha com no mínimo 8 caracteres', async () => {
    const res = await gql(REGISTER, {
      data: { name: 'Ana', email: 'ana@teste.com', password: '123' },
    })

    expect(res.errors?.[0]?.message).toBe(
      'A senha deve ter no mínimo 8 caracteres!'
    )
  })

  it('faz login com credenciais válidas', async () => {
    const { user } = await registerUser()
    const res = await gql(LOGIN, {
      data: { email: 'ANA@teste.com', password: '12345678' },
    })

    expect(res.data.login.token).toEqual(expect.any(String))
    expect(res.data.login.user.id).toBe(user.id)
  })

  it('recusa senha incorreta', async () => {
    await registerUser()
    const res = await gql(LOGIN, {
      data: { email: 'ana@teste.com', password: 'senha-errada' },
    })

    expect(res.errors?.[0]?.message).toBe('E-mail ou senha inválidos!')
  })

  it('retorna o usuário logado em me', async () => {
    const { token, user } = await registerUser()
    const res = await gql(ME, {}, token)

    expect(res.data.me).toEqual(user)
  })

  it('bloqueia me sem token ou com token inválido', async () => {
    const withoutToken = await gql(ME)
    const invalidToken = await gql(ME, {}, 'token-invalido')

    expect(withoutToken.errors?.[0]?.message).toBe('Usuário não autenticado!')
    expect(invalidToken.errors?.[0]?.message).toBe('Usuário não autenticado!')
  })

  it('atualiza o nome do usuário logado', async () => {
    const { token } = await registerUser()
    const res = await gql(UPDATE_USER, { data: { name: ' Ana Maria ' } }, token)

    expect(res.data.updateUser.name).toBe('Ana Maria')
  })
})

describe('cors', () => {
  it('libera a origem do front-end', async () => {
    const res = await request(await getApp())
      .options('/graphql')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')

    expect(res.headers['access-control-allow-origin']).toBe(
      'http://localhost:5173'
    )
  })
})
