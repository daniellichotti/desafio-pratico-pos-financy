import { afterAll, beforeEach } from 'vitest'
import { prismaClient } from '../prisma/prisma'

beforeEach(async () => {
  await prismaClient.transaction.deleteMany()
  await prismaClient.category.deleteMany()
  await prismaClient.user.deleteMany()
})

afterAll(async () => {
  await prismaClient.$disconnect()
})
