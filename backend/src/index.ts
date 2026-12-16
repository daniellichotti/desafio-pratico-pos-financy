import { createApp } from './app'

async function bootstrap() {
  const app = await createApp()
  const port = Number(process.env.PORT ?? 4000)

  app.listen({ port }, () => {
    console.log(`Servidor iniciado em http://localhost:${port}/graphql`)
  })
}

bootstrap()
