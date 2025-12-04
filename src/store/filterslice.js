// src/store/filterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  year: new Date().getFullYear(),
};

const filterSlice = createSlice({
  name: 'filter',
  initialState,
  reducers: {
    setYear(state, action) {
      state.year = action.payload;
    },
  },
});

export const { setYear } = filterSlice.actions;
export default filterSlice.reducer;
