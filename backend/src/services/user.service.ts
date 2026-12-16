import { prismaClient } from '../../prisma/prisma'
import { UpdateUserInput } from '../dtos/input/user.input'

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const name = data.name.trim()
    if (!name) throw new Error('Informe o seu nome!')

    return prismaClient.user.update({
      where: { id },
      data: { name },
    })
  }
}
