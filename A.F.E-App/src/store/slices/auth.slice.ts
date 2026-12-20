import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { UserProfile } from "@/src/types/user";

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isBootstrapping: true,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(
      state,
      action: PayloadAction<{ user: UserProfile; token?: string | null }>
    ) {
      state.user = action.payload.user;
      if (action.payload.token !== undefined) {
        state.token = action.payload.token;
      }
      state.isAuthenticated = true;
      state.isBootstrapping = false;
    },
    setUser(state, action: PayloadAction<UserProfile>) {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    setBootstrapping(state, action: PayloadAction<boolean>) {
      state.isBootstrapping = action.payload;
    },
    logoutState(state) {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isBootstrapping = false;
    },
  },
});

export const { setCredentials, setUser, setBootstrapping, logoutState } =
  authSlice.actions;

export default authSlice.reducer;
