import { useState, useEffect, useMemo } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { setTodos, addTodo, updateTodo, deleteTodo, toggleComplete, moveTodoUp, moveTodoDown } from '../redux/TodoCRUD/crudSlice'
import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
const MySwal = withReactContent(Swal)
import empty_state_img from '../assets/images/empty_state-no-bg.png'
import { Trash2, Edit, ArrowUp, ArrowDown, CheckCircle2 } from 'lucide-react'

function TodoApp(){

    const API_BASE = import.meta.env.VITE_API_BASE
    
    // Get todos from Redux store
    const todos = useSelector((state) => state.crud.todos)
    const dispatch = useDispatch()

    const [newTask, setNewTask] = useState("")
    const [editIndex, setEditIndex] = useState(null)
    const [isBlocked, setIsBlocked] = useState('blocked')

    // Sort todos: incomplete first, then completed
    const sortedTasks = useMemo(() => {
        return [...todos].sort((a, b) => {
            if (a.completed === b.completed) return 0;
            return a.completed ? 1 : -1;
        });
    }, [todos]);

    async function fetchTodos() {
        try {
            const res = await fetch(API_BASE)
            const data = await res.json()
            if(res.ok && data.success) {
                dispatch(setTodos(data.todos || []))
            } else {
                throw new Error(data.message || 'Failed to load todos')
            }
        } catch (err) {
            console.error(err)
            MySwal.fire({ icon: 'error', title: 'Unable to load todos', text: err.message || err })
        }
    }

    useEffect(() => {
        fetchTodos()
    }, [])

    function handleInputChange(event){
        setNewTask(event.target.value)
        if(editIndex !== null) {
            const originalTask = sortedTasks.find(task => task._id === editIndex);
            if(event.target.value.length === 0 || originalTask?.text === event.target.value) {
                setIsBlocked('blocked')
            } else {
                setIsBlocked('unblocked')
            }
        } else {
            if(event.target.value.length === 0) {
                setIsBlocked('blocked')
            } else {
                setIsBlocked('unblocked')
            }
        }
    }

    async function addOrSaveTask(){
        if(newTask.trim() === "") return

        try {
            if(editIndex !== null){
                const res = await fetch(`${API_BASE}/${editIndex}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: newTask.trim() })
                })
                const data = await res.json()
                if(!res.ok || !data.success) throw new Error(data.message || 'Failed to update')

                dispatch(updateTodo(data.todo))
                setEditIndex(null)
                setNewTask("")
                setIsBlocked('blocked')

                MySwal.fire({ toast: true, icon: 'success', position: 'top', showConfirmButton: false, timer: 1500, title: "Task updated successfully", background: "#1e1e1e", color: "#d3d3d3", timerProgressBar: true })
            }else{
                const res = await fetch(API_BASE, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ text: newTask.trim() })
                })
                const data = await res.json()
                if(!res.ok || !data.success) throw new Error(data.message || 'Failed to add')

                dispatch(addTodo(data.todo))
                setNewTask("")
                setIsBlocked('blocked')

                MySwal.fire({ toast: true, position: 'top', showConfirmButton: false, timer: 2000, timerProgressBar: true, icon: 'success', title: 'Task added successfully', background: '#1e1e1e', color: '#d3d3d3' })
            }
        } catch (err) {
            console.error(err)
            MySwal.fire({ icon: 'error', title: 'Error', text: err.message || err })
        }
    };

    function deleteTask(id) {
        const task = sortedTasks.find(t => t._id === id);
        const taskName = task?.text || ''
        
        if(!id) {
            MySwal.fire({ icon: 'error', title: 'Error', text: 'Invalid task' })
            return
        }

        MySwal.fire({
            title: <p>Are you sure?</p>,
            html: <i>Do you want to delete <b>{taskName}</b>?</i>,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete',
            cancelButtonText: 'Cancel',
            background: '#1e1e1e',
            color: '#d3d3d3',
            customClass: { popup: 'font-poppins text-xs p-[0px_80px_10px_80px] rounded-xl shadow-[0_4px_15px_rgba(0,0,0,0.3)]' }
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await fetch(`${API_BASE}/${id}`, { method: 'DELETE' })
                    const data = await res.json()
                    if(!res.ok || !data.success) throw new Error(data.message || 'Delete failed')
                    
                    dispatch(deleteTodo(id))
                    MySwal.fire({ toast: true, icon: 'success', position: 'top', showConfirmButton: false, timer: 1500, title: `${taskName} deleted`, background: '#1e1e1e', color: '#d3d3d3' })
                } catch (err) {
                    console.error(err)
                    MySwal.fire({ icon: 'error', title: 'Delete failed', text: err.message || err })
                }
            }
        });
    }

    function editTask(id){
        const task = sortedTasks.find(t => t._id === id);
        setEditIndex(id)
        setNewTask(task.text)

        setTimeout(() => {
            const input = document.querySelector('input')
            if(input){
                input.focus()
            }
        }, 0);
    }

    const moveUp = (index) => {
        if (index > 0 && !sortedTasks[index].completed) {
            // Find the actual indices in the original todos array
            const currentTask = sortedTasks[index];
            const previousTask = sortedTasks[index - 1];
            
            const currentIdx = todos.findIndex(t => t._id === currentTask._id);
            const previousIdx = todos.findIndex(t => t._id === previousTask._id);
            
            dispatch(moveTodoUp(currentIdx))
        }
    };

    const moveDown = (index) => {
        const nextTask = sortedTasks[index + 1];
        if (index < sortedTasks.length - 1 && !sortedTasks[index].completed && !nextTask?.completed) {
            // Find the actual indices in the original todos array
            const currentTask = sortedTasks[index];
            const nextTaskInList = sortedTasks[index + 1];
            
            const currentIdx = todos.findIndex(t => t._id === currentTask._id);
            const nextIdx = todos.findIndex(t => t._id === nextTaskInList._id);
            
            dispatch(moveTodoDown(currentIdx))
        }
    };

    async function handleTaskCompletion(id) {
        const todo = sortedTasks.find(t => t._id === id);
        if(!todo || !todo._id) {
            MySwal.fire({ icon: 'error', title: 'Error', text: 'Invalid task' })
            return
        }
        try {
            const res = await fetch(`${API_BASE}/${todo._id}/completed`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ completed: !todo.completed })
            })
            const data = await res.json()
            if(!res.ok || !data.success) throw new Error(data.message || 'Failed to update completion')
            
            dispatch(toggleComplete({ _id: todo._id, completed: !todo.completed }))
        } catch (err) {
            console.error(err)
            MySwal.fire({ icon: 'error', title: 'Error', text: err.message || err })
        }
    }

    return(
        <div className='min-h-screen bg-slate-900 py-10'>
            <div className='max-w-[800px] w-full mx-auto'>

                <h1 className="font-montserrat-alternates my-0 mx-auto mb-[60px] border-b border-dashed border-slate-600 text-5xl w-max text-slate-200">
                    TODO LIST
                </h1>
                
                <div className="flex mx-auto flex-wrap max-w-[600px] w-4/5 items-center justify-center">
                    <input 
                        type="text" 
                        value={newTask}
                        onChange={handleInputChange}
                        placeholder='Enter Task...' 
                        autoFocus={editIndex !== null}
                        onKeyDown={(e)=>{
                            if(e.key === 'Enter') addOrSaveTask()
                        }}
                        className="h-10 w-3/5 px-5 rounded-full border-2 border-indigo-600 transition-[border] duration-200 text-slate-900 bg-slate-100 font-poppins hover:border-indigo-500 focus:border-[3px] focus:border-indigo-500 focus:outline-none placeholder:text-[0.8rem] placeholder:text-slate-500"
                    />

                    {editIndex !== null ? 
                        <div className="inline-block">
                            <button 
                                type="submit" 
                                onClick={addOrSaveTask} 
                                className={`text-white max-w-[90px] w-[12vw] min-w-[80px] h-10 rounded-full font-poppins text-[0.78rem] ml-2.5 transform scale-100 hover:shadow-[0px_0px_10px_0.5px_rgba(99,102,241,0.6)] hover:scale-[1.02] hover:cursor-pointer ${
                                    isBlocked === 'blocked' 
                                    ? 'bg-gradient-to-br from-slate-400 to-slate-500 border-2 border-slate-600 pointer-events-none' 
                                    : 'gradient-submit border-2 border-indigo-700'
                                }`}
                            >
                                Save Task
                            </button>
                            <button 
                                className='text-white gradient-cancel px-[18px] h-10 border-none rounded-full font-poppins text-xs ml-2.5 transform scale-100 hover:shadow-[0px_0px_10px_0.5px_rgba(239,68,68,0.6)] hover:cursor-pointer hover:scale-[1.02]' 
                                onClick={()=>{
                                    setEditIndex(null)
                                    setNewTask("")
                                    setIsBlocked('blocked')
                                }}
                            >
                                Cancel
                            </button>
                        </div>
                    : 
                        <button 
                            type="submit" 
                            onClick={addOrSaveTask} 
                            className={`text-white max-w-[90px] w-[12vw] min-w-[80px] h-10 rounded-full font-poppins text-[0.78rem] ml-2.5 transform scale-100 hover:shadow-[0px_0px_10px_0.5px_rgba(99,102,241,0.6)] hover:scale-[1.02] hover:cursor-pointer ${
                                isBlocked === 'blocked' 
                                ? 'bg-gradient-to-br from-slate-400 to-slate-500 border-2 border-slate-600 pointer-events-none' 
                                : 'gradient-submit border-2 border-indigo-700'
                            }`}
                        >
                            Add Task
                        </button> 
                    }
                </div>
                
                <div className="h-auto w-full mx-auto">
                    <h2 className="font-poppins mt-10 mx-auto mb-5 w-max text-slate-200 border-b border-slate-600">
                        Tasks
                    </h2>
                    
                    {sortedTasks.length === 0 && (
                        <div className="relative h-[280px] aspect-square mx-auto top-1/2">
                            <img src={empty_state_img} alt="Empty Tasks" className="h-auto w-full object-contain opacity-40" />
                        </div>
                    )}
                    
                    {sortedTasks.length > 0 && (       
                        <ol className="h-auto w-4/5 mx-auto flex flex-col items-center border-2 border-slate-700 p-[0px_20px] rounded-[20px] bg-slate-800/50">
                            {sortedTasks.map((task, index)=>(
                                <li key={task._id} className="flex justify-between items-center w-full py-[15px] border-b border-slate-700 last:border-b-0">
                                    <div className="flex items-center gap-2.5 flex-1">
                                        <input 
                                            type="checkbox"
                                            checked={task.completed}
                                            onChange={() => handleTaskCompletion(task._id)}
                                            className="w-[18px] h-[18px] cursor-pointer accent-indigo-500"
                                        />
                                        <span 
                                            className={`flex-1 w-3/5 min-w-[40%] break-words font-ubuntu text-left text-lg font-semibold transition-all duration-300 max-[500px]:text-base ${
                                                task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                                            }`}
                                        >
                                            {task.text}
                                        </span>
                                    </div>

                                    <div className="flex min-w-[30%] justify-center items-center gap-2 max-[500px]:min-w-[15%] max-[500px]:gap-1">
                                        <button 
                                            onClick={()=>{deleteTask(task._id)}} 
                                            className="border-none rounded-[10px] h-[35px] w-[35px] gradient-delete transform scale-100 hover:cursor-pointer hover:shadow-[0px_0px_16px_1px_rgba(239,68,68,0.7)] hover:scale-[1.05] max-[500px]:h-[25px] max-[500px]:w-[25px] flex items-center justify-center"
                                        >
                                            <Trash2 className="w-5 h-5 text-white max-[500px]:w-4 max-[500px]:h-4" />
                                        </button>

                                        <button 
                                            onClick={()=>{editTask(task._id)}} 
                                            className="border-none rounded-[10px] h-[35px] w-[35px] gradient-edit transform scale-100 hover:cursor-pointer hover:shadow-[0px_0px_16px_1px_rgba(99,102,241,0.7)] hover:scale-[1.05] max-[500px]:h-[25px] max-[500px]:w-[25px] flex items-center justify-center"
                                        >
                                            <Edit className="w-5 h-5 text-white max-[500px]:w-4 max-[500px]:h-4" />
                                        </button>

                                        {!task.completed ? (
                                            <div className="flex gap-1 border-[1.5px] border-teal-500/30 rounded-lg p-[3px_2.6px]">
                                                <button 
                                                    onClick={()=>{moveUp(index)}} 
                                                    disabled={index === 0}
                                                    className={`border-none rounded-md h-[30px] w-[30px] gradient-move font-bold text-white transform scale-100 hover:scale-[1.05] hover:cursor-pointer hover:shadow-[0px_0px_10px_0.1px_rgba(20,184,166,0.7)] max-[500px]:h-5 max-[500px]:w-5 flex items-center justify-center ${
                                                        index === 0 ? 'opacity-50 cursor-not-allowed' : ''
                                                    }`}
                                                >
                                                    <ArrowUp className="w-4 h-4 text-white max-[500px]:w-3 max-[500px]:h-3" />
                                                </button>
                                                <button 
                                                    onClick={()=>{moveDown(index)}} 
                                                    disabled={index >= sortedTasks.filter(t => !t.completed).length - 1}
                                                    className={`border-none rounded-md h-[30px] w-[30px] gradient-move font-bold text-white transform scale-100 hover:scale-[1.05] hover:cursor-pointer hover:shadow-[0px_0px_10px_0.1px_rgba(20,184,166,0.7)] max-[500px]:h-5 max-[500px]:w-5 flex items-center justify-center ${
                                                        index >= sortedTasks.filter(t => !t.completed).length - 1 ? 'opacity-50 cursor-not-allowed' : ''
                                                    }`}
                                                >
                                                    <ArrowDown className="w-4 h-4 text-white max-[500px]:w-3 max-[500px]:h-3" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1 w-[68px] max-[500px]:w-[44px] justify-center px-2 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
                                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 max-[500px]:w-3 max-[500px]:h-3" />
                                                <span className="text-emerald-400 text-[0.65rem] font-semibold font-poppins max-[500px]:text-[0.55rem]">Done</span>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    )}
                </div>

            </div>
        </div>
    )
}

export default TodoApp
