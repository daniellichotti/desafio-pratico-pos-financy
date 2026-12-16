import { prismaClient } from '../../prisma/prisma'
import { LoginInput, RegisterInput } from '../dtos/input/auth.input'
import { UserModel } from '../models/user.model'
import { comparePassword, hashPassword } from '../utils/hash'
import { signJwt } from '../utils/jwt'

export class AuthService {
  async login(data: LoginInput) {
    const existingUser = await prismaClient.user.findUnique({
      where: {
        email: data.email.trim().toLowerCase(),
      },
    })
    if (!existingUser) throw new Error('E-mail ou senha inválidos!')
    const compare = await comparePassword(data.password, existingUser.password)
    if (!compare) throw new Error('E-mail ou senha inválidos!')
    return this.generateToken(existingUser)
  }

  async register(data: RegisterInput) {
    const name = data.name.trim()
    const email = data.email.trim().toLowerCase()

    if (!name) throw new Error('Informe o seu nome!')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error('E-mail inválido!')
    }
    if (data.password.length < 8) {
      throw new Error('A senha deve ter no mínimo 8 caracteres!')
    }

    const existingUser = await prismaClient.user.findUnique({
      where: {
        email,
      },
    })
    if (existingUser) throw new Error('E-mail já cadastrado!')

    const hash = await hashPassword(data.password)

    const user = await prismaClient.user.create({
      data: {
        name,
        email,
        password: hash,
      },
    })
    return this.generateToken(user)
  }

  generateToken(user: UserModel) {
    const token = signJwt({ id: user.id, email: user.email }, '7d')
    return { token, user }
  }
}
