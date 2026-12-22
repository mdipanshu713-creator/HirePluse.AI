import { createSlice } from '@reduxjs/toolkit'

// createSlice: Helper to write Redux logic (combines actions + reducers)
const userSlice = createSlice({
    
    // 1. NAME: Used as a prefix for generated action types.
    // Example: "user/setUserData"
    name: "user",

    // 2. INITIAL STATE: The "blank slate" when app loads.
    // This defines the shape of your data.
    initialState: {
        userData: null
    },

    // 3. REDUCERS: Functions that update the state.
    // They receive (currentState, action)
    reducers: {
        
        // Action Name: setUserData
        setUserData: (state, action) => {
            // 🔹 LOGIC: 
            // action.payload = the data sent from your component
            // (e.g., dispatch(setUserData({ name: "Dipanshu" })))
            
            // 🔹 NOTE: Redux Toolkit uses "Immer" under the hood.
            // You can write "state.userData = ..." directly (no need for ...state copies).
            state.userData = action.payload;
        }

    }
})

// 4. EXPORT ACTIONS: 
// Exporting these allows components to trigger state changes.
// Usage: dispatch(setUserData(user))
export const { setUserData } = userSlice.actions

// 5. EXPORT REDUCER: 
// Goes to store.js to be registered.
export default userSlice.reducer