import { describe, expect, it } from 'vitest'
import {
  CREATE_TRANSACTION,
  createCategory,
  createTransaction,
  gql,
  registerUser,
} from './helpers'

const LIST_TRANSACTIONS = `
  query ListTransactions {
    listTransactions { id description }
  }
`

const UPDATE_TRANSACTION = `
  mutation UpdateTransaction($id: String!, $data: UpdateTransactionInput!) {
    updateTransaction(id: $id, data: $data) {
      id description amount type date
      category { id }
    }
  }
`

const DELETE_TRANSACTION = `
  mutation DeleteTransaction($id: String!) {
    deleteTransaction(id: $id)
  }
`

const baseData = {
  description: 'Salário',
  amount: 450000,
  type: 'income',
  date: '2026-12-05T00:00:00.000Z',
}

describe('transações', () => {
  it('cria uma transação com categoria', async () => {
    const { token } = await registerUser()
    const category = await createCategory(token, 'Trabalho')
    const res = await gql(
      CREATE_TRANSACTION,
      { data: { ...baseData, categoryId: category.id } },
      token
    )

    expect(res.data.createTransaction).toMatchObject({
      description: 'Salário',
      amount: 450000,
      type: 'income',
      date: '2026-12-05T00:00:00.000Z',
      category: { id: category.id, title: 'Trabalho' },
    })
  })

  it('exige valor maior que zero', async () => {
    const { token } = await registerUser()
    const res = await gql(
      CREATE_TRANSACTION,
      { data: { ...baseData, amount: 0 } },
      token
    )

    expect(res.errors?.[0]?.message).toBe('O valor deve ser maior que zero!')
  })

  it('não permite usar categoria de outro usuário', async () => {
    const ana = await registerUser()
    const bia = await registerUser('bia@teste.com', 'Bia')
    const category = await createCategory(ana.token)

    const res = await gql(
      CREATE_TRANSACTION,
      { data: { ...baseData, categoryId: category.id } },
      bia.token
    )

    expect(res.errors?.[0]?.message).toBe('Categoria não encontrada')
  })

  it('exige autenticação', async () => {
    const res = await gql(CREATE_TRANSACTION, { data: baseData })

    expect(res.errors?.[0]?.message).toBe('Usuário não autenticado!')
  })

  it('lista apenas as transações do usuário, da mais recente para a mais antiga', async () => {
    const ana = await registerUser()
    const bia = await registerUser('bia@teste.com', 'Bia')
    await createTransaction(ana.token, {
      description: 'Antiga',
      date: '2026-10-01T00:00:00.000Z',
    })
    await createTransaction(ana.token, {
      description: 'Recente',
      date: '2026-12-10T00:00:00.000Z',
    })
    await createTransaction(bia.token, { description: 'Da Bia' })

    const res = await gql(LIST_TRANSACTIONS, {}, ana.token)

    expect(
      res.data.listTransactions.map((t: { description: string }) => t.description)
    ).toEqual(['Recente', 'Antiga'])
  })

  it('edita uma transação', async () => {
    const { token } = await registerUser()
    const category = await createCategory(token)
    const transaction = await createTransaction(token, {
      categoryId: category.id,
    })

    const res = await gql(
      UPDATE_TRANSACTION,
      {
        id: transaction.id,
        data: { description: 'Feira', amount: 12345, type: 'income' },
      },
      token
    )

    expect(res.data.updateTransaction).toMatchObject({
      id: transaction.id,
      description: 'Feira',
      amount: 12345,
      type: 'income',
      category: { id: category.id },
    })
  })

  it('não permite editar ou deletar transação de outro usuário', async () => {
    const ana = await registerUser()
    const bia = await registerUser('bia@teste.com', 'Bia')
    const transaction = await createTransaction(ana.token)

    const update = await gql(
      UPDATE_TRANSACTION,
      { id: transaction.id, data: { amount: 1 } },
      bia.token
    )
    const remove = await gql(
      DELETE_TRANSACTION,
      { id: transaction.id },
      bia.token
    )

    expect(update.errors?.[0]?.message).toBe('Transação não encontrada')
    expect(remove.errors?.[0]?.message).toBe('Transação não encontrada')
  })

  it('deleta uma transação', async () => {
    const { token } = await registerUser()
    const transaction = await createTransaction(token)

    const res = await gql(DELETE_TRANSACTION, { id: transaction.id }, token)
    const list = await gql(LIST_TRANSACTIONS, {}, token)

    expect(res.data.deleteTransaction).toBe(true)
    expect(list.data.listTransactions).toEqual([])
  })
})
