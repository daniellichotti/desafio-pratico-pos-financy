import 'reflect-metadata'
import express from 'express'
import cors from 'cors'
import { ApolloServer } from '@apollo/server'
import { buildSchema } from 'type-graphql'
import { expressMiddleware } from '@as-integrations/express5'
import { AuthResolver } from './resolvers/auth.resolver'
import { UserResolver } from './resolvers/user.resolver'
import { CategoryResolver } from './resolvers/category.resolver'
import { TransactionResolver } from './resolvers/transaction.resolver'
import { buildContext } from './graphql/context'
import { UPLOAD_DIR } from './utils/upload'

export async function createApp() {
  const app = express()

  // Habilitar CORS
  app.use(
    cors({
      origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
      credentials: true,
    })
  )

  const schema = await buildSchema({
    resolvers: [
      AuthResolver,
      UserResolver,
      CategoryResolver,
      TransactionResolver,
    ],
    validate: false,
    // o schema.graphql só é gerado em desenvolvimento
    emitSchemaFile: ['test', 'production'].includes(process.env.NODE_ENV ?? '')
      ? false
      : './schema.graphql',
  })

  const server = new ApolloServer({
    schema,
  })

  await server.start()

  // Avatares enviados pelos usuários
  app.use('/uploads', express.static(UPLOAD_DIR))

  app.use(
    '/graphql',
    // limite maior para comportar o avatar em base64
    express.json({ limit: '3mb' }),
    expressMiddleware(server, {
      context: buildContext,
    })
  )

  return app
}
