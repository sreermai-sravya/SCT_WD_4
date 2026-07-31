/*==================================================
        TASKMASTER PRO
        SCRIPT.JS
==================================================*/

/*=========================================
            DOM ELEMENTS
=========================================*/

const taskInput = document.getElementById("taskInput");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");
const taskTime = document.getElementById("taskTime");

const addTaskBtn = document.getElementById("addTaskBtn");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressRing = document.getElementById("progressRing");
const progressPercent = document.getElementById("progressPercent");

const searchInput = document.getElementById("searchInput");

const filterButtons = document.querySelectorAll(".filter-btn");

const editModal = document.getElementById("editModal");
const editTaskInput = document.getElementById("editTaskInput");
const editCategory = document.getElementById("editCategory");
const editPriority = document.getElementById("editPriority");
const editTaskDate = document.getElementById("editTaskDate");
const editTaskTime = document.getElementById("editTaskTime");

const saveEdit = document.getElementById("saveEdit");
const cancelEdit = document.getElementById("cancelEdit");

const exportBtn = document.getElementById("exportBtn");
const clearCompleted = document.getElementById("clearCompleted");

const floatingBtn = document.getElementById("floatingAdd");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const currentDate = document.getElementById("currentDate");

const themeToggle = document.getElementById("themeToggle");

/*=========================================
        GLOBAL VARIABLES
=========================================*/

let tasks = [];

let editIndex = null;

let currentFilter = "all";

/*=========================================
        LOAD TASKS
=========================================*/

const savedTasks = localStorage.getItem("taskmaster_tasks");

if(savedTasks){

    tasks = JSON.parse(savedTasks);

}

/*=========================================
        SAVE TASKS
=========================================*/

function saveTasks(){

    localStorage.setItem(
        "taskmaster_tasks",
        JSON.stringify(tasks)
    );

}

/*=========================================
        SHOW TOAST
=========================================*/

function showToast(message){

    toastMessage.textContent = message;

    toast.classList.add("show");

    setTimeout(()=>{

        toast.classList.remove("show");

    },2500);

}

/*=========================================
        LIVE DATE
=========================================*/

function updateDate(){

    const today = new Date();

    const options = {

        weekday:"long",
        day:"numeric",
        month:"long",
        year:"numeric"

    };

    currentDate.textContent =
        today.toLocaleDateString("en-IN",options);

}

updateDate();

/*=========================================
        THEME TOGGLE
=========================================*/

const savedTheme =
localStorage.getItem("theme");

if(savedTheme==="light"){

    document.body.classList.add("light");

    themeToggle.innerHTML =
    '<i class="fa-solid fa-sun"></i>';

}

themeToggle.addEventListener("click",()=>{

    document.body.classList.toggle("light");

    if(document.body.classList.contains("light")){

        localStorage.setItem(
            "theme",
            "light"
        );

        themeToggle.innerHTML =
        '<i class="fa-solid fa-sun"></i>';

    }

    else{

        localStorage.setItem(
            "theme",
            "dark"
        );

        themeToggle.innerHTML =
        '<i class="fa-solid fa-moon"></i>';

    }

});

/*=========================================
        DATE LIMIT
=========================================*/

const today = new Date()
.toISOString()
.split("T")[0];

taskDate.min = today;

editTaskDate.min = today;/*=========================================
        ADD TASK
=========================================*/

addTaskBtn.addEventListener("click", addTask);

floatingBtn.addEventListener("click", addTask);

function addTask() {

    const title = taskInput.value.trim();
    const category = taskCategory.value;
    const priority = taskPriority.value;
    const date = taskDate.value;
    const time = taskTime.value;

    if (title === "") {

        showToast("Please enter a task.");

        return;

    }

    const task = {

        title,
        category,
        priority,
        date,
        time,
        completed: false

    };

    tasks.push(task);

    saveTasks();

    clearInputs();

    renderTasks();

    showToast("Task added successfully!");

}

/*=========================================
        CLEAR INPUTS
=========================================*/

function clearInputs() {

    taskInput.value = "";
    taskCategory.selectedIndex = 0;
    taskPriority.selectedIndex = 1;
    taskDate.value = "";
    taskTime.value = "";

}

/*=========================================
        RENDER TASKS
=========================================*/

function renderTasks() {

    taskList.innerHTML = "";

    let completed = 0;

    let filteredTasks = tasks.filter(task => {

        if (currentFilter === "completed")
            return task.completed;

        if (currentFilter === "pending")
            return !task.completed;

        return true;

    });

    const search = searchInput.value.toLowerCase();

    filteredTasks = filteredTasks.filter(task =>
        task.title.toLowerCase().includes(search)
    );

    if (filteredTasks.length === 0) {

        emptyState.style.display = "flex";

    } else {

        emptyState.style.display = "none";

    }

    filteredTasks.forEach((task, index) => {

        if (task.completed) completed++;

        let priorityClass = task.priority.toLowerCase();

        const div = document.createElement("div");

        div.className = `task-item ${task.completed ? "completed" : ""}`;

        div.innerHTML = `

<div class="task-left">

<input type="checkbox"
${task.completed ? "checked" : ""}
onchange="toggleComplete(${tasks.indexOf(task)})">

<div class="task-details">

<div class="task-title">

${task.title}

</div>

<div class="task-date-time">

<span>

<i class="fa-solid fa-calendar"></i>

${task.date || "--"}

</span>

<span>

<i class="fa-solid fa-clock"></i>

${task.time || "--"}

</span>

</div>

<div class="badges">

<span class="category">

${task.category}

</span>

<span class="priority ${priorityClass}">

${task.priority}

</span>

</div>

</div>

</div>

<div class="task-actions">

<button
class="edit-btn"
onclick="openEditModal(${tasks.indexOf(task)})">

<i class="fa-solid fa-pen"></i>

</button>

<button
class="delete-btn"
onclick="deleteTask(${tasks.indexOf(task)})">

<i class="fa-solid fa-trash"></i>

</button>

</div>

`;

        taskList.appendChild(div);

    });

    updateStatistics();

}

/*=========================================
        UPDATE STATISTICS
=========================================*/

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;

    const pending = total - completed;

    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

    let percent = 0;

    if (total > 0) {

        percent = Math.round((completed / total) * 100);

    }

    progressPercent.textContent = percent + "%";

    const circumference = 339;

    const offset = circumference - (percent / 100) * circumference;

    progressRing.style.strokeDashoffset = offset;

}/*=========================================
        SEARCH FUNCTIONALITY
=========================================*/

searchInput.addEventListener("input", () => {

    renderTasks();

});

/*=========================================
        FILTER BUTTONS
=========================================*/

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();

    });

});

/*=========================================
        TOGGLE COMPLETE
=========================================*/

function toggleComplete(index) {

    tasks[index].completed = !tasks[index].completed;

    saveTasks();

    renderTasks();

    if(tasks[index].completed){

        showToast("Task Completed 🎉");

    }

    else{

        showToast("Task Marked Pending");

    }

}

/*=========================================
        DELETE TASK
=========================================*/

function deleteTask(index){

    const confirmDelete = confirm(
        "Delete this task?"
    );

    if(!confirmDelete){

        return;

    }

    tasks.splice(index,1);

    saveTasks();

    renderTasks();

    showToast("Task Deleted");

}

/*=========================================
        OPEN EDIT MODAL
=========================================*/

function openEditModal(index){

    editIndex = index;

    editTaskInput.value =
        tasks[index].title;

    editCategory.value =
        tasks[index].category;

    editPriority.value =
        tasks[index].priority;

    editTaskDate.value =
        tasks[index].date;

    editTaskTime.value =
        tasks[index].time;

    editModal.classList.add("active");

}

/*=========================================
        SAVE EDIT
=========================================*/

saveEdit.addEventListener("click",()=>{

    const title =
        editTaskInput.value.trim();

    if(title===""){

        showToast("Task cannot be empty");

        return;

    }

    tasks[editIndex].title =
        title;

    tasks[editIndex].category =
        editCategory.value;

    tasks[editIndex].priority =
        editPriority.value;

    tasks[editIndex].date =
        editTaskDate.value;

    tasks[editIndex].time =
        editTaskTime.value;

    saveTasks();

    renderTasks();

    editModal.classList.remove("active");

    showToast("Task Updated");

});

/*=========================================
        CANCEL EDIT
=========================================*/

cancelEdit.addEventListener("click",()=>{

    editModal.classList.remove("active");

});

/*=========================================
        CLOSE MODAL
=========================================*/

window.addEventListener("click",(e)=>{

    if(e.target===editModal){

        editModal.classList.remove("active");

    }

});/*=========================================
        EXPORT TASKS
=========================================*/

exportBtn.addEventListener("click", () => {

    if (tasks.length === 0) {

        showToast("No tasks to export.");

        return;

    }

    const data = JSON.stringify(tasks, null, 2);

    const blob = new Blob([data], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "TaskMaster_Pro_Tasks.json";

    link.click();

    URL.revokeObjectURL(url);

    showToast("Tasks Exported Successfully");

});

/*=========================================
        CLEAR COMPLETED TASKS
=========================================*/

clearCompleted.addEventListener("click", () => {

    const completed = tasks.filter(task => task.completed);

    if (completed.length === 0) {

        showToast("No completed tasks found.");

        return;

    }

    if (!confirm("Delete all completed tasks?")) {

        return;

    }

    tasks = tasks.filter(task => !task.completed);

    saveTasks();

    renderTasks();

    showToast("Completed Tasks Cleared");

});

/*=========================================
        ENTER KEY SUPPORT
=========================================*/

taskInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){

        addTask();

    }

});

editTaskInput.addEventListener("keypress", function(e){

    if(e.key === "Enter"){

        saveEdit.click();

    }

});

/*=========================================
        FLOATING BUTTON
=========================================*/

floatingBtn.addEventListener("click", () => {

    taskInput.focus();

    window.scrollTo({

        top:0,

        behavior:"smooth"

    });

});

/*=========================================
        HIGHLIGHT DUE TASKS
=========================================*/

function highlightTasks(){

    const cards = document.querySelectorAll(".task-item");

    const today = new Date().toISOString().split("T")[0];

    cards.forEach((card,index)=>{

        card.classList.remove("today","overdue");

        const task = tasks[index];

        if(!task.date || task.completed) return;

        if(task.date === today){

            card.classList.add("today");

        }

        else if(task.date < today){

            card.classList.add("overdue");

        }

    });

}

/*=========================================
        UPDATE RENDER
=========================================*/

const oldRender = renderTasks;

renderTasks = function(){

    oldRender();

    highlightTasks();

};

/*=========================================
        INITIALIZE APP
=========================================*/

renderTasks();

/*=========================================
        AUTO UPDATE DATE
=========================================*/

setInterval(updateDate,60000);

/*=========================================
        WELCOME TOAST
=========================================*/

setTimeout(()=>{

    showToast("Welcome to TaskMaster Pro!");

},800);

/*=========================================
        END OF SCRIPT.JS
=========================================*/