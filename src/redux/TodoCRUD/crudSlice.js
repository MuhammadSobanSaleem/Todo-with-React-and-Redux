import {createSlice} from '@reduxjs/toolkit';

const initialState = {
    todos: [],
};  

export const crudSlice = createSlice({
    name: 'crud',
    initialState,
    reducers: {
        // Set all todos (for initial fetch)
        setTodos: (state, action) => {
            state.todos = action.payload;
        },
        
        // Add new todo
        addTodo: (state, action) => {
            state.todos.push(action.payload);
        },
        
        // Update existing todo
        updateTodo: (state, action) => {
            const index = state.todos.findIndex(todo => todo._id === action.payload._id);
            if (index !== -1) {
                state.todos[index] = action.payload;
            }
        },
        
        // Delete todo
        deleteTodo: (state, action) => {
            state.todos = state.todos.filter(todo => todo._id !== action.payload);
        },
        
        // Toggle completion status
        toggleComplete: (state, action) => {
            const index = state.todos.findIndex(todo => todo._id === action.payload._id);
            if (index !== -1) {
                state.todos[index].completed = action.payload.completed;
            }
        },
        
        // Move todo up
        moveTodoUp: (state, action) => {
            const index = action.payload;
            if (index > 0) {
                [state.todos[index - 1], state.todos[index]] = [state.todos[index], state.todos[index - 1]];
            }
        },
        
        // Move todo down
        moveTodoDown: (state, action) => {
            const index = action.payload;
            if (index < state.todos.length - 1) {
                [state.todos[index + 1], state.todos[index]] = [state.todos[index], state.todos[index + 1]];
            }
        }
    }
});

export const { 
    setTodos, 
    addTodo, 
    updateTodo, 
    deleteTodo, 
    toggleComplete,
    moveTodoUp,
    moveTodoDown 
} = crudSlice.actions;

export default crudSlice.reducer;