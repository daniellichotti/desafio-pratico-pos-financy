import { prismaClient } from '../../prisma/prisma'
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../dtos/input/category.input'

export class CategoryService {
  async createCategory(data: CreateCategoryInput, userId: string) {
    const title = data.title.trim()
    if (!title) throw new Error('Informe o título da categoria!')

    return prismaClient.category.create({
      data: {
        title,
        description: data.description?.trim() || null,
        icon: data.icon,
        color: data.color,
        userId,
      },
    })
  }

  async listCategories(userId: string) {
    return prismaClient.category.findMany({
      where: { userId },
      orderBy: { title: 'asc' },
    })
  }

  async findCategory(id: string, userId: string) {
    const category = await prismaClient.category.findFirst({
      where: { id, userId },
    })
    if (!category) throw new Error('Categoria não encontrada')
    return category
  }

  async updateCategory(id: string, data: UpdateCategoryInput, userId: string) {
    await this.findCategory(id, userId)

    const title = data.title?.trim()
    if (data.title != null && !title) {
      throw new Error('Informe o título da categoria!')
    }

    return prismaClient.category.update({
      where: { id },
      data: {
        title: title || undefined,
        description:
          data.description === undefined
            ? undefined
            : data.description?.trim() || null,
        icon: data.icon ?? undefined,
        color: data.color ?? undefined,
      },
    })
  }

  async deleteCategory(id: string, userId: string) {
    await this.findCategory(id, userId)
    // as transações da categoria ficam sem categoria (onDelete: SetNull)
    await prismaClient.category.delete({
      where: { id },
    })
    return true
  }
}
