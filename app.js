const SUPABASE_URL = "https://zqbphqejeacpvngjpons.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_YqpVOzfw3J-uuFZyfL7DWA_zppPDdfP";

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUserId = localStorage.getItem("guest_user_id");
if (!currentUserId) {
    currentUserId = crypto.randomUUID();
    localStorage.setItem("guest_user_id", currentUserId);
}

async function loadTasks() {
    const { data, error } = await supabaseClient
    .from("tasks")
    .select("*")
    .eq("user_id", currentUserId)
    .order("created_at", { ascending: true });
    
    if (error) {
        console.error("Error loading tasks:", error);
        return;
    }
    
    document.getElementById("todo").innerHTML = "";
    document.getElementById("inprogress").innerHTML = "";
    document.getElementById("done").innerHTML = "";
    
    data.forEach(task => renderTask(task));
}

function renderTask(task) {
    const el = document.createElement("div");
    el.className = "task";
    el.innerText = task.title;
    el.dataset.id = task.id;
    
    let columnId = "todo";
    if (task.status === "in_progress") columnId = "inprogress";
    if (task.status === "done") columnId = "done";
    
    document.getElementById(columnId).appendChild(el);
}

async function addTask() {
    const input = document.getElementById("taskInput");
    const value = input.value.trim();
    
    if (!value) return;
    
    const { error } = await supabaseClient.from("tasks").insert([
        {
            title: value,
            status: "todo",
            user_id: currentUserId
        }
    ]);
    
    if (error) {
        console.error("Error adding task:", error);
        return;
    }
    
    input.value = "";
    loadTasks();
}

async function updateTaskStatus(taskId, newStatus) {
    const { error } = await supabaseClient
    .from("tasks")
    .update({ status: newStatus })
    .eq("id", taskId)
    .eq("user_id", currentUserId);
    
    if (error) {
        console.error("Error updating task status:", error);
    }
}

function setupSortable(columnId, statusValue) {
    new Sortable(document.getElementById(columnId), {
        group: "tasks",
        animation: 150,
        onEnd: async function (evt) {
            const taskId = evt.item.dataset.id;
            await updateTaskStatus(taskId, statusValue);
        }
    });
}

setupSortable("todo", "todo");
setupSortable("inprogress", "in_progress");
setupSortable("done", "done");

loadTasks();