import { configureStore } from "@reduxjs/toolkit";
import arcadeReducer from "./slices/arcadeSlice";

export const store = configureStore({
  reducer: {
    arcade: arcadeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
