import { create } from 'zustand'
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware'
import { apolloClient } from '@/lib/graphql/apollo'
import type { User, RegisterInput, LoginInput } from '@/types'
import {
  LOGIN,
  REGISTER,
  REMOVE_AVATAR,
  UPDATE_AVATAR,
  UPDATE_USER,
} from '@/lib/graphql/mutations/Auth'

type AuthPayload = {
  token: string
  user: User
}

type RegisterMutationData = {
  register: AuthPayload
}

type LoginMutationData = {
  login: AuthPayload
}

type UpdateUserMutationData = {
  updateUser: User
}

type UpdateAvatarMutationData = {
  updateAvatar: User
}

type RemoveAvatarMutationData = {
  removeAvatar: User
}

// "Lembrar-me": com a opção marcada a sessão fica no localStorage;
// sem ela, fica no sessionStorage e termina ao fechar o navegador.
let rememberSession = true

const authStorage: StateStorage = {
  getItem: (name) => {
    const local = localStorage.getItem(name)
    if (local) return local
    rememberSession = false
    return sessionStorage.getItem(name)
  },
  setItem: (name, value) => {
    const target = rememberSession ? localStorage : sessionStorage
    const other = rememberSession ? sessionStorage : localStorage
    other.removeItem(name)
    target.setItem(name, value)
  },
  removeItem: (name) => {
    localStorage.removeItem(name)
    sessionStorage.removeItem(name)
  },
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  signup: (data: RegisterInput) => Promise<boolean>
  login: (data: LoginInput, remember?: boolean) => Promise<boolean>
  updateUser: (name: string) => Promise<boolean>
  updateAvatar: (image: string) => Promise<boolean>
  removeAvatar: () => Promise<boolean>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: async (loginData: LoginInput, remember = true) => {
        const { data } = await apolloClient.mutate<
          LoginMutationData,
          { data: LoginInput }
        >({
          mutation: LOGIN,
          variables: {
            data: {
              email: loginData.email,
              password: loginData.password,
            },
          },
        })
        if (data?.login) {
          const { user, token } = data.login
          rememberSession = remember
          set({ user, token, isAuthenticated: true })
          return true
        }
        return false
      },
      signup: async (registerData: RegisterInput) => {
        const { data } = await apolloClient.mutate<
          RegisterMutationData,
          { data: RegisterInput }
        >({
          mutation: REGISTER,
          variables: {
            data: {
              name: registerData.name,
              email: registerData.email,
              password: registerData.password,
            },
          },
        })
        if (data?.register) {
          const { user, token } = data.register
          rememberSession = true
          set({ user, token, isAuthenticated: true })
          return true
        }
        return false
      },
      updateUser: async (name: string) => {
        const { data } = await apolloClient.mutate<
          UpdateUserMutationData,
          { data: { name: string } }
        >({
          mutation: UPDATE_USER,
          variables: { data: { name } },
        })
        if (data?.updateUser) {
          set({ user: data.updateUser })
          return true
        }
        return false
      },
      updateAvatar: async (image: string) => {
        const { data } = await apolloClient.mutate<
          UpdateAvatarMutationData,
          { image: string }
        >({
          mutation: UPDATE_AVATAR,
          variables: { image },
        })
        if (data?.updateAvatar) {
          set({ user: data.updateAvatar })
          return true
        }
        return false
      },
      removeAvatar: async () => {
        const { data } = await apolloClient.mutate<RemoveAvatarMutationData>({
          mutation: REMOVE_AVATAR,
        })
        if (data?.removeAvatar) {
          set({ user: data.removeAvatar })
          return true
        }
        return false
      },
      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        })
        apolloClient.clearStore()
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => authStorage),
      partialize: ({ user, token, isAuthenticated }) => ({
        user,
        token,
        isAuthenticated,
      }),
    }
  )
)
