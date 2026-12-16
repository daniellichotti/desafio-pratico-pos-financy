import { prismaClient } from '../../prisma/prisma'
import { UpdateUserInput } from '../dtos/input/user.input'
import { deleteAvatar, saveAvatar } from '../utils/upload'

export class UserService {
  async updateUser(id: string, data: UpdateUserInput) {
    const name = data.name.trim()
    if (!name) throw new Error('Informe o seu nome!')

    return prismaClient.user.update({
      where: { id },
      data: { name },
    })
  }

  async updateAvatar(id: string, image: string, currentAvatar?: string | null) {
    const avatarUrl = await saveAvatar(image, id)
    const user = await prismaClient.user.update({
      where: { id },
      data: { avatarUrl },
    })
    await deleteAvatar(currentAvatar)
    return user
  }

  async removeAvatar(id: string, currentAvatar?: string | null) {
    const user = await prismaClient.user.update({
      where: { id },
      data: { avatarUrl: null },
    })
    await deleteAvatar(currentAvatar)
    return user
  }
}
