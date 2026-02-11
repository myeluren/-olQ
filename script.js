const TASKS_STORAGE = 'tasks';
let tasks = JSON.parse(localStorage.getItem(TASKS_STORAGE) || '[]');
let currentImage = null;

document.getElementById('uploadBtn').addEventListener('click', () => {
    document.getElementById('imageInput').click();
});

document.getElementById('imageInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    hideError();
    currentImage = await fileToBase64(file);
    document.getElementById('previewImage').src = currentImage;
    document.getElementById('taskForm').style.display = 'block';
    e.target.value = '';
});

document.getElementById('submitTask').addEventListener('click', () => {
    const title = document.getElementById('taskTitle').value.trim();
    const status = document.getElementById('taskStatus').value;
    const startTime = document.getElementById('taskStartTime').value;
    const endTime = document.getElementById('taskEndTime').value;

    if (!title || !startTime || !endTime) {
        showError('请填写完整信息');
        return;
    }

    const taskData = { title, status, startTime, endTime };

    if (isDuplicate(taskData)) {
        showError('该任务已存在，请勿重复添加');
        return;
    }

    tasks.push({ ...taskData, id: Date.now(), image: currentImage });
    saveTasks();
    renderTasks();
    resetForm();
});

document.getElementById('cancelTask').addEventListener('click', resetForm);

function resetForm() {
    document.getElementById('taskForm').style.display = 'none';
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskStartTime').value = '';
    document.getElementById('taskEndTime').value = '';
    currentImage = null;
    hideError();
}

function isDuplicate(newTask) {
    return tasks.some(task =>
        task.title === newTask.title &&
        task.endTime === newTask.endTime
    );
}

function renderTasks() {
    const sortedTasks = [...tasks].sort((a, b) =>
        new Date(b.endTime) - new Date(a.endTime)
    );

    const taskList = document.getElementById('taskList');
    taskList.innerHTML = sortedTasks.map(task => {
        const isUrgent = isTaskUrgent(task.endTime);
        return `
            <div class="task-card ${isUrgent ? 'urgent' : ''}">
                <img src="${task.image}" alt="${task.title}" class="task-image">
                <div class="task-content">
                    ${isUrgent ? '<span class="urgent-badge">⚠️ 即将到期</span>' : ''}
                    <div class="task-title">${task.title}</div>
                    <div class="task-info">📅 开始：${task.startTime}</div>
                    <div class="task-info">⏰ 截止：${task.endTime}</div>
                    <div class="task-status">
                        <select onchange="updateStatus(${task.id}, this.value)">
                            <option value="待发货" ${task.status === '待发货' ? 'selected' : ''}>待发货</option>
                            <option value="商家已发货" ${task.status === '商家已发货' ? 'selected' : ''}>商家已发货</option>
                            <option value="待创作" ${task.status === '待创作' ? 'selected' : ''}>待创作</option>
                            <option value="已结束" ${task.status === '已结束' ? 'selected' : ''}>已结束</option>
                        </select>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function isTaskUrgent(endTime) {
    const end = new Date(endTime);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfter = new Date(tomorrow);
    dayAfter.setDate(dayAfter.getDate() + 1);

    return end >= tomorrow && end < dayAfter;
}

window.updateStatus = (id, status) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.status = status;
        saveTasks();
    }
};

function saveTasks() {
    localStorage.setItem(TASKS_STORAGE, JSON.stringify(tasks));
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function showError(message) {
    const errorEl = document.getElementById('error');
    errorEl.textContent = message;
    errorEl.style.display = 'block';
}

function hideError() {
    document.getElementById('error').style.display = 'none';
}

function checkNotifications() {
    if ('Notification' in window && Notification.permission === 'granted') {
        tasks.forEach(task => {
            if (isTaskUrgent(task.endTime) && task.status !== '已结束') {
                new Notification('任务提醒', {
                    body: `任务"${task.title}"即将到期（${task.endTime}）`,
                    icon: task.image
                });
            }
        });
    }
}

if ('Notification' in window && Notification.permission === 'default') {
    Notification.requestPermission();
}

renderTasks();
checkNotifications();
setInterval(checkNotifications, 3600000);
