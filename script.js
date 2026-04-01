// Data Initialization
let videos = JSON.parse(localStorage.getItem('courseVideos')) || [
    { id: "wn49bJOYAZM", title: "Introduction to Programming" },
    { id: "4EP8YzcN0hQ", title: "Introduction to Java" }
];
let completedVideos = JSON.parse(localStorage.getItem('javaDsaProgress')) || [];
let currentTask = JSON.parse(localStorage.getItem('todayTask')) || { name: "No task", deadline: null };

// Clock Logic
function updateClock() {
    if (!currentTask.deadline) return;
    
    const now = new Date().getTime();
    const deadline = new Date(currentTask.deadline).getTime();
    const diff = deadline - now;

    if (diff <= 0) {
        document.getElementById('clock').innerHTML = "Time's Up!";
        return;
    }

    const h = Math.floor(diff / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    document.getElementById('hours').innerText = h.toString().padStart(2, '0');
    document.getElementById('minutes').innerText = m.toString().padStart(2, '0');
    document.getElementById('seconds').innerText = s.toString().padStart(2, '0');
}

setInterval(updateClock, 1000);

// Admin Functions
function openAdmin() {
    const pw = prompt("Enter Admin Password:");
    if (pw === "admin123") {
        document.getElementById('adminModal').style.display = 'flex';
        renderAdminVideos();
    } else {
        alert("Wrong password!");
    }
}

function closeAdmin() { document.getElementById('adminModal').style.display = 'none'; }

function saveTask() {
    currentTask = {
        name: document.getElementById('adminTaskInput').value,
        deadline: document.getElementById('adminTaskTime').value
    };
    localStorage.setItem('todayTask', JSON.stringify(currentTask));
    renderApp();
    closeAdmin();
}

function addVideo() {
    const title = document.getElementById('vTitle').value;
    const youtubeId = document.getElementById('vId').value;
    const localFile = document.getElementById('vLocal').files[0];

    if (!title) { alert("Please enter a title"); return; }

    let videoData = { title: title, id: null, localPath: null, isLocal: false };

    if (localFile) {
        // Create a local URL for the file
        videoData.localPath = URL.createObjectURL(localFile);
        videoData.isLocal = true;
        videoData.id = 'local-' + Date.now();
    } else if (youtubeId) {
        videoData.id = youtubeId;
        videoData.isLocal = false;
    } else {
        alert("Provide a YouTube ID or select a Local File");
        return;
    }

    videos.push(videoData);
    localStorage.setItem('courseVideos', JSON.stringify(videos));
    
    renderApp();
    renderAdminVideos();
    
    // Reset inputs
    document.getElementById('vTitle').value = '';
    document.getElementById('vId').value = '';
    document.getElementById('vLocal').value = '';
}

function deleteVideo(index) {
    videos.splice(index, 1);
    localStorage.setItem('courseVideos', JSON.stringify(videos));
    renderApp();
    renderAdminVideos();
}

// UI Rendering
function renderApp() {
    const list = document.getElementById('videoList');
    list.innerHTML = '';
    videos.forEach((video, index) => {
        const li = document.createElement('li');
        li.className = 'video-item';
        const isChecked = completedVideos.includes(video.id) ? 'checked' : '';
        li.innerHTML = `
            <input type="checkbox" ${isChecked} onclick="toggleComplete('${video.id}', event)">
            <span onclick="playVideo(${index})">
                ${video.isLocal ? '📁' : '📺'} ${video.title}
            </span>
        `;
        list.appendChild(li);
    });
    document.getElementById('taskDisplay').innerText = currentTask.name;
    updateProgress();
}

function renderAdminVideos() {
    const adminList = document.getElementById('adminVideoList');
    adminList.innerHTML = '';
    videos.forEach((v, index) => {
        adminList.innerHTML += `
            <div class="admin-v-item">
                <span>${v.title}</span>
                <button onclick="deleteVideo(${index})" style="color: #ef4444; background:none; border:none; cursor:pointer;">Delete</button>
            </div>
        `;
    });
}

// function playVideo(id, title) {
//     document.getElementById('mainPlayer').src = `https://www.youtube.com/embed/${id}?autoplay=1`;
//     document.getElementById('videoTitle').innerText = title;
// }

function playVideo(index) {
    const video = videos[index];
    const wrapper = document.querySelector('.video-wrapper');
    const titleDisplay = document.getElementById('videoTitle');
    
    titleDisplay.innerText = video.title;

    // Clear wrapper and inject the correct player
    if (video.isLocal) {
        wrapper.innerHTML = `<video id="localPlayer" controls autoplay>
                                <source src="${video.localPath}" type="video/mp4">
                             </video>`;
    } else {
        wrapper.innerHTML = `<iframe id="mainPlayer" 
                                src="https://www.youtube.com/embed/${video.id}?autoplay=1" 
                                frameborder="0" allowfullscreen></iframe>`;
    }

    // Highlight active item
    document.querySelectorAll('.video-item').forEach((el, i) => {
        el.classList.toggle('active', i === index);
    });
}

function toggleComplete(id, event) {
    event.stopPropagation();
    completedVideos = completedVideos.includes(id) ? completedVideos.filter(v => v !== id) : [...completedVideos, id];
    localStorage.setItem('javaDsaProgress', JSON.stringify(completedVideos));
    updateProgress();
}

function updateProgress() {
    const percent = videos.length ? Math.round((completedVideos.length / videos.length) * 100) : 0;
    document.getElementById('progressFill').style.width = percent + '%';
    document.getElementById('progressText').innerText = percent + '%';
}

function toggleFocus() {
    document.body.classList.toggle('focus-mode');
}

// Initial Load
renderApp();