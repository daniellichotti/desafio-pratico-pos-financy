import request from 'supertest'
import type { Express } from 'express'
import { createApp } from '../src/app'

type GqlResponse<T> = {
  data?: T
  errors?: { message: string }[]
}

let app: Express | undefined

export async function getApp() {
  app ??= await createApp()
  return app
}

export async function gql<T = any>(
  query: string,
  variables?: Record<string, unknown>,
  token?: string
): Promise<GqlResponse<T>> {
  const req = request(await getApp())
    .post('/graphql')
    .send({ query, variables })
  if (token) req.set('Authorization', `Bearer ${token}`)
  const res = await req
  return res.body
}

export const REGISTER = `
  mutation Register($data: RegisterInput!) {
    register(data: $data) {
      token
      user { id name email }
    }
  }
`

export async function registerUser(
  email = 'ana@teste.com',
  name = 'Ana Teste',
  password = '12345678'
) {
  const res = await gql(REGISTER, { data: { name, email, password } })
  if (!res.data) throw new Error(res.errors?.[0]?.message)
  return res.data.register as {
    token: string
    user: { id: string; name: string; email: string }
  }
}

export const CREATE_CATEGORY = `
  mutation CreateCategory($data: CreateCategoryInput!) {
    createCategory(data: $data) { id title description icon color }
  }
`

export async function createCategory(token: string, title = 'Alimentação') {
  const res = await gql(
    CREATE_CATEGORY,
    { data: { title, icon: 'utensils', color: 'blue' } },
    token
  )
  if (!res.data) throw new Error(res.errors?.[0]?.message)
  return res.data.createCategory as { id: string; title: string }
}

export const CREATE_TRANSACTION = `
  mutation CreateTransaction($data: CreateTransactionInput!) {
    createTransaction(data: $data) {
      id description amount type date
      category { id title }
    }
  }
`

export async function createTransaction(
  token: string,
  data: Record<string, unknown> = {}
) {
  const res = await gql(
    CREATE_TRANSACTION,
    {
      data: {
        description: 'Mercado',
        amount: 5000,
        type: 'expense',
        date: '2026-12-01T00:00:00.000Z',
        ...data,
      },
    },
    token
  )
  if (!res.data) throw new Error(res.errors?.[0]?.message)
  return res.data.createTransaction as {
    id: string
    category: { id: string } | null
  }
}
