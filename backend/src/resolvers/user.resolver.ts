import { Arg, Mutation, Query, Resolver, UseMiddleware } from 'type-graphql'
import { UpdateUserInput } from '../dtos/input/user.input'
import { GqlUser } from '../graphql/decorators/user.decorator'
import { IsAuth } from '../middlewares/auth.middleware'
import { UserModel } from '../models/user.model'
import { UserService } from '../services/user.service'

@Resolver(() => UserModel)
@UseMiddleware(IsAuth)
export class UserResolver {
  private userService = new UserService()

  @Query(() => UserModel)
  async me(@GqlUser() user: UserModel): Promise<UserModel> {
    return user
  }

  @Mutation(() => UserModel)
  async updateUser(
    @Arg('data', () => UpdateUserInput) data: UpdateUserInput,
    @GqlUser() user: UserModel
  ): Promise<UserModel> {
    return this.userService.updateUser(user.id, data)
  }
}
