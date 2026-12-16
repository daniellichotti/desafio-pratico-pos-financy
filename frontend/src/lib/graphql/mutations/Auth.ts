import { gql } from '@apollo/client'

export const LOGIN = gql`
  mutation Login($data: LoginInput!) {
    login(data: $data) {
      token
      user {
        id
        name
        email
        avatarUrl
        createdAt
        updatedAt
      }
    }
  }
`

export const REGISTER = gql`
  mutation Register($data: RegisterInput!) {
    register(data: $data) {
      token
      user {
        id
        name
        email
        avatarUrl
        createdAt
        updatedAt
      }
    }
  }
`

export const UPDATE_USER = gql`
  mutation UpdateUser($data: UpdateUserInput!) {
    updateUser(data: $data) {
      id
      name
      email
      avatarUrl
      createdAt
      updatedAt
    }
  }
`

export const UPDATE_AVATAR = gql`
  mutation UpdateAvatar($image: String!) {
    updateAvatar(image: $image) {
      id
      name
      email
      avatarUrl
      createdAt
      updatedAt
    }
  }
`

export const REMOVE_AVATAR = gql`
  mutation RemoveAvatar {
    removeAvatar {
      id
      name
      email
      avatarUrl
      createdAt
      updatedAt
    }
  }
`
