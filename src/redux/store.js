import { configureStore } from '@reduxjs/toolkit'
import crudReducer from './TodoCRUD/crudSlice.js'

export const store = configureStore({
  reducer: {
    crud : crudReducer,
  },
})