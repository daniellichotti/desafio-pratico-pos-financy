import { gql } from '@apollo/client'

export const LIST_TRANSACTIONS = gql`
  query ListTransactions {
    listTransactions {
      id
      description
      amount
      type
      date
      categoryId
      category {
        id
        title
        icon
        color
      }
    }
  }
`
