import { describe, expect, it } from 'vitest'
import {
  CREATE_CATEGORY,
  createCategory,
  createTransaction,
  gql,
  registerUser,
} from './helpers'

const LIST_CATEGORIES = `
  query ListCategories {
    listCategories { id title }
  }
`

const UPDATE_CATEGORY = `
  mutation UpdateCategory($id: String!, $data: UpdateCategoryInput!) {
    updateCategory(id: $id, data: $data) { id title description icon color }
  }
`

const DELETE_CATEGORY = `
  mutation DeleteCategory($id: String!) {
    deleteCategory(id: $id)
  }
`

const LIST_TRANSACTIONS = `
  query ListTransactions {
    listTransactions { id category { id } }
  }
`

describe('categorias', () => {
  it('cria uma categoria', async () => {
    const { token } = await registerUser()
    const res = await gql(
      CREATE_CATEGORY,
      {
        data: {
          title: ' Transporte ',
          description: 'Ônibus e combustível',
          icon: 'car-front',
          color: 'purple',
        },
      },
      token
    )

    expect(res.data.createCategory).toMatchObject({
      title: 'Transporte',
      description: 'Ônibus e combustível',
      icon: 'car-front',
      color: 'purple',
    })
  })

  it('exige título', async () => {
    const { token } = await registerUser()
    const res = await gql(
      CREATE_CATEGORY,
      { data: { title: '  ', icon: 'tag', color: 'blue' } },
      token
    )

    expect(res.errors?.[0]?.message).toBe('Informe o título da categoria!')
  })

  it('exige autenticação', async () => {
    const res = await gql(LIST_CATEGORIES)

    expect(res.errors?.[0]?.message).toBe('Usuário não autenticado!')
  })

  it('lista apenas as categorias do usuário logado', async () => {
    const ana = await registerUser()
    const bia = await registerUser('bia@teste.com', 'Bia')
    await createCategory(ana.token, 'Mercado')
    await createCategory(ana.token, 'Casa')
    await createCategory(bia.token, 'Viagem')

    const res = await gql(LIST_CATEGORIES, {}, ana.token)

    expect(res.data.listCategories.map((c: { title: string }) => c.title)).toEqual(
      ['Casa', 'Mercado']
    )
  })

  it('edita uma categoria', async () => {
    const { token } = await registerUser()
    const category = await createCategory(token)
    const res = await gql(
      UPDATE_CATEGORY,
      { id: category.id, data: { title: 'Restaurantes', color: 'orange' } },
      token
    )

    expect(res.data.updateCategory).toMatchObject({
      id: category.id,
      title: 'Restaurantes',
      icon: 'utensils',
      color: 'orange',
    })
  })

  it('não permite editar ou deletar categoria de outro usuário', async () => {
    const ana = await registerUser()
    const bia = await registerUser('bia@teste.com', 'Bia')
    const category = await createCategory(ana.token)

    const update = await gql(
      UPDATE_CATEGORY,
      { id: category.id, data: { title: 'Invadida' } },
      bia.token
    )
    const remove = await gql(DELETE_CATEGORY, { id: category.id }, bia.token)

    expect(update.errors?.[0]?.message).toBe('Categoria não encontrada')
    expect(remove.errors?.[0]?.message).toBe('Categoria não encontrada')
  })

  it('deleta uma categoria mantendo as transações sem categoria', async () => {
    const { token } = await registerUser()
    const category = await createCategory(token)
    const transaction = await createTransaction(token, {
      categoryId: category.id,
    })

    const res = await gql(DELETE_CATEGORY, { id: category.id }, token)
    const categories = await gql(LIST_CATEGORIES, {}, token)
    const transactions = await gql(LIST_TRANSACTIONS, {}, token)

    expect(res.data.deleteCategory).toBe(true)
    expect(categories.data.listCategories).toEqual([])
    expect(transactions.data.listTransactions).toEqual([
      { id: transaction.id, category: null },
    ])
  })
})
