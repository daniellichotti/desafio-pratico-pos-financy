import { prismaClient } from '../../prisma/prisma'
import {
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../dtos/input/transaction.input'
import { CategoryService } from './category.service'

export class TransactionService {
  private categoryService = new CategoryService()

  async createTransaction(data: CreateTransactionInput, userId: string) {
    const description = data.description.trim()
    if (!description) throw new Error('Informe a descrição da transação!')
    if (data.amount <= 0) throw new Error('O valor deve ser maior que zero!')
    if (data.categoryId) {
      await this.categoryService.findCategory(data.categoryId, userId)
    }

    return prismaClient.transaction.create({
      data: {
        description,
        amount: data.amount,
        type: data.type,
        date: data.date,
        categoryId: data.categoryId || null,
        userId,
      },
    })
  }

  async listTransactions(userId: string) {
    return prismaClient.transaction.findMany({
      where: { userId },
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
    })
  }

  async findTransaction(id: string, userId: string) {
    const transaction = await prismaClient.transaction.findFirst({
      where: { id, userId },
    })
    if (!transaction) throw new Error('Transação não encontrada')
    return transaction
  }

  async updateTransaction(
    id: string,
    data: UpdateTransactionInput,
    userId: string
  ) {
    await this.findTransaction(id, userId)

    const description = data.description?.trim()
    if (data.description != null && !description) {
      throw new Error('Informe a descrição da transação!')
    }
    if (data.amount != null && data.amount <= 0) {
      throw new Error('O valor deve ser maior que zero!')
    }
    if (data.categoryId) {
      await this.categoryService.findCategory(data.categoryId, userId)
    }

    return prismaClient.transaction.update({
      where: { id },
      data: {
        description: description || undefined,
        amount: data.amount ?? undefined,
        type: data.type ?? undefined,
        date: data.date ?? undefined,
        categoryId:
          data.categoryId === undefined ? undefined : data.categoryId || null,
      },
    })
  }

  async deleteTransaction(id: string, userId: string) {
    await this.findTransaction(id, userId)
    await prismaClient.transaction.delete({
      where: { id },
    })
    return true
  }
}
