let workers = JSON.parse(localStorage.getItem("workers")) || {};

// Register Service Worker for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function() {
    navigator.serviceWorker.register('sw.js')
      .then(function(registration) {
        console.log('ServiceWorker registration successful');
      })
      .catch(function(err) {
        console.log('ServiceWorker registration failed: ', err);
      });
  });
}

// PWA Install Prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  showInstallButton();
});

function showInstallButton() {
  if (deferredPrompt) {
    const installBtn = document.createElement('button');
    installBtn.textContent = '📱 Install App';
    installBtn.className = 'install-btn';
    installBtn.onclick = installPWA;
    document.querySelector('h2').after(installBtn);
  }
}

function installPWA() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('User accepted the install prompt');
      }
      deferredPrompt = null;
      document.querySelector('.install-btn')?.remove();
    });
  }
}

function showAdminLogin() {
    document.getElementById("adminLogin").style.display = "block";
}

function backToDashboard() {
    document.getElementById("staffPanel").style.display = "none";
    document.getElementById("adminPanel").style.display = "none";
    document.getElementById("roleSelection").style.display = "block";
    document.getElementById("adminLogin").style.display = "none";
    document.getElementById("adminPass").value = "";
}

function login(role) {
    if (role === "admin") {
        const pass = document.getElementById("adminPass").value;
        if (pass !== "rjpogi") return alert("Wrong password");

        document.getElementById("adminPanel").style.display = "block";
        loadSubmissions();
        loadManpowerList();
        populateDeptFilter();
        initializeBulkAdd();
    } else {
        document.getElementById("staffPanel").style.display = "block";
        generateTables();
    }

    document.getElementById("roleSelection").style.display = "none";
    document.getElementById("adminLogin").style.display = "none";
}

// GENERATE TABLES
function generateTables() {
    const container = document.getElementById("tables");
    container.innerHTML = "";

    const deptMap = {};
    Object.keys(workers).forEach(dept => {
        workers[dept].forEach(workerObj => {
            const workerName = typeof workerObj === 'string' ? workerObj : workerObj.name;
            if (!deptMap[dept]) deptMap[dept] = [];
            deptMap[dept].push(workerName);
        });
    });

    Object.keys(deptMap).forEach(dept => {
        let html = `
        <div class="controls">
            <strong>${dept} DEPARTMENT</strong>
            <button onclick="selectAll('${dept}')">Select All</button>
            <button onclick="applyTime('${dept}')">Apply Time</button>
            <button onclick="applyActivity('${dept}')">Apply Activity</button>
            <div class="time-inputs">
                <input type="time" id="time1-${dept}" placeholder="Time In 1">
                <input type="time" id="time2-${dept}" placeholder="Time Out 1">
                <input type="time" id="time3-${dept}" placeholder="Time In 2">
                <input type="time" id="time4-${dept}" placeholder="Time Out 2">
                <input type="text" placeholder="Activity" id="act-${dept}">
            </div>
        </div>

        <table>
        <tr>
            <th>Select</th>
            <th>Name</th>
            <th>Time In 1</th>
            <th>Time Out 1</th>
            <th>Time In 2</th>
            <th>Time Out 2</th>
            <th>Activity</th>
        </tr>
        `;

        deptMap[dept].forEach(name => {
            html += `
            <tr>
                <td><input type="checkbox" class="${dept}"></td>
                <td>${name}</td>
                <td><input type="time"></td>
                <td><input type="time"></td>
                <td><input type="time"></td>
                <td><input type="time"></td>
                <td><input type="text"></td>
            </tr>`;
        });

        html += "</table>";
        container.innerHTML += html;
    });

    enableEnterKey();
}

// SELECT ALL
function selectAll(dept) {
    document.querySelectorAll(`.${dept}`).forEach(cb => cb.checked = true);
}

// APPLY TIME
function applyTime(dept) {
    const t1 = document.getElementById(`time1-${dept}`).value;
    const t2 = document.getElementById(`time2-${dept}`).value;
    const t3 = document.getElementById(`time3-${dept}`).value;
    const t4 = document.getElementById(`time4-${dept}`).value;

    document.querySelectorAll(`.${dept}`).forEach(cb => {
        if (cb.checked) {
            let row = cb.closest("tr");
            row.children[2].querySelector("input").value = t1;
            row.children[3].querySelector("input").value = t2;
            row.children[4].querySelector("input").value = t3;
            row.children[5].querySelector("input").value = t4;
        }
    });
}

// APPLY ACTIVITY
function applyActivity(dept) {
    const act = document.getElementById(`act-${dept}`).value;

    document.querySelectorAll(`.${dept}`).forEach(cb => {
        if (cb.checked) {
            let row = cb.closest("tr");
            row.children[6].querySelector("input").value = act;
        }
    });
}

// ENTER KEY SUPPORT
function enableEnterKey() {
    document.querySelectorAll("input").forEach(input => {
        input.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                e.preventDefault();
                let inputs = Array.from(document.querySelectorAll("input"));
                let index = inputs.indexOf(this);
                if (inputs[index + 1]) inputs[index + 1].focus();
            }
        });
    });
}

// SUBMIT
function submitData() {
    let data = [];

    document.querySelectorAll("table").forEach(table => {
        table.querySelectorAll("tr").forEach(row => {
            const cb = row.querySelector("input[type='checkbox']");
            if (cb && cb.checked) {
                data.push({
                    name: row.children[1].innerText,
                    timeIn1: row.children[2].querySelector("input").value,
                    timeOut1: row.children[3].querySelector("input").value,
                    timeIn2: row.children[4].querySelector("input").value,
                    timeOut2: row.children[5].querySelector("input").value,
                    activity: row.children[6].querySelector("input").value
                });
            }
        });
    });

    if (data.length === 0) return alert("Please select at least one worker");

    let submissions = JSON.parse(localStorage.getItem("submissions")) || [];
    submissions.push({
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        data: data
    });
    localStorage.setItem("submissions", JSON.stringify(submissions));

    alert("Submitted!");

    // RESET FORM
    generateTables();
}

// HR VIEW - SUBMISSIONS
function loadSubmissions() {
    let submissions = JSON.parse(localStorage.getItem("submissions")) || [];
    let html = "";

    if (submissions.length === 0) {
        html = "<p>No submissions yet.</p>";
    } else {
        submissions.forEach((submission, idx) => {
            html += `<div class="submission-card">
                <h5>Submission #${idx + 1} - ${submission.date} ${submission.time}</h5>
                <table class="submissions-table">
                <tr>
                    <th>Name</th>
                    <th>Time In 1</th>
                    <th>Time Out 1</th>
                    <th>Time In 2</th>
                    <th>Time Out 2</th>
                    <th>Activity</th>
                </tr>`;
            
            submission.data.forEach(worker => {
                html += `<tr>
                    <td>${worker.name}</td>
                    <td>${worker.timeIn1 || 'N/A'}</td>
                    <td>${worker.timeOut1 || 'N/A'}</td>
                    <td>${worker.timeIn2 || 'N/A'}</td>
                    <td>${worker.timeOut2 || 'N/A'}</td>
                    <td>${worker.activity || 'N/A'}</td>
                </tr>`;
            });

            html += `</table></div>`;
        });
    }

    document.getElementById("submissions").innerHTML = html;
}

// LOAD MANPOWER LIST ORGANIZED BY DATE
function loadManpowerList() {
    let html = "";
    const deptFilter = document.getElementById("deptFilter").value;
    
    let manpowerByDate = {};
    
    Object.keys(workers).forEach(dept => {
        if (deptFilter !== "all" && dept !== deptFilter) return;
        
        workers[dept].forEach(workerObj => {
            const worker = typeof workerObj === 'object' ? workerObj : { name: workerObj, position: 'N/A', date: 'N/A' };
            const date = worker.date || new Date().toLocaleDateString();
            
            if (!manpowerByDate[date]) {
                manpowerByDate[date] = [];
            }
            
            manpowerByDate[date].push({
                ...worker,
                dept: dept
            });
        });
    });
    
    const dates = Object.keys(manpowerByDate).sort((a, b) => new Date(b) - new Date(a));
    
    if (dates.length === 0) {
        html = `<p>No manpower added yet.</p>`;
    } else {
        dates.forEach(date => {
            html += `<div class="manpower-date-card">
                <h5>Added on: ${date}</h5>
                <table class="manpower-table">
                <tr>
                    <th>Name</th>
                    <th>Position</th>
                    <th>Department</th>
                </tr>`;
            
            manpowerByDate[date].forEach(worker => {
                html += `<tr>
                    <td>${worker.name}</td>
                    <td>${worker.position || 'N/A'}</td>
                    <td>${worker.dept}</td>
                </tr>`;
            });
            
            html += `</table></div>`;
        });
    }
    
    document.getElementById("manpowerList").innerHTML = html;
}

// POPULATE DEPARTMENT FILTER
function populateDeptFilter() {
    const departments = Object.keys(workers);
    const filterSelect = document.getElementById("deptFilter");
    
    // Clear existing options except "All Departments"
    while (filterSelect.options.length > 1) {
        filterSelect.remove(1);
    }
    
    // Add department options
    departments.forEach(dept => {
        const option = document.createElement("option");
        option.value = dept;
        option.textContent = dept;
        filterSelect.appendChild(option);
    });
}

// FILTER MANPOWER BY DEPARTMENT
function filterManpowerByDept() {
    loadManpowerList();
}

// INITIALIZE BULK ADD
function initializeBulkAdd() {
    // Start with one row
    const container = document.getElementById("bulkWorkersList");
    container.innerHTML = `
        <div class="bulk-row">
            <input type="text" placeholder="Worker Name" class="bulk-name">
            <input type="text" placeholder="Position/Role" class="bulk-position">
            <button onclick="removeBulkRow(this)" class="remove-row-btn">×</button>
        </div>
    `;
}

// ADD BULK ROW
function addBulkRow() {
    const container = document.getElementById("bulkWorkersList");
    const row = document.createElement("div");
    row.className = "bulk-row";
    row.innerHTML = `
        <input type="text" placeholder="Worker Name" class="bulk-name">
        <input type="text" placeholder="Position/Role" class="bulk-position">
        <button onclick="removeBulkRow(this)" class="remove-row-btn">×</button>
    `;
    container.appendChild(row);
}

// REMOVE BULK ROW
function removeBulkRow(button) {
    const rows = document.querySelectorAll(".bulk-row");
    if (rows.length > 1) {
        button.closest(".bulk-row").remove();
    } else {
        alert("At least one worker is required");
    }
}

// ADD BULK WORKERS
function addBulkWorkers() {
    const dept = document.getElementById("bulkDept").value;
    const rows = document.querySelectorAll(".bulk-row");
    
    if (!dept) return alert("Enter department name");
    
    let addedCount = 0;
    const errors = [];
    
    rows.forEach(row => {
        const name = row.querySelector(".bulk-name").value.trim();
        const position = row.querySelector(".bulk-position").value.trim();
        
        if (name && position) {
            // Create department if it doesn't exist
            if (!workers[dept]) {
                workers[dept] = [];
            }
            
            // Check if worker already exists
            const workerExists = workers[dept].some(w => 
                (typeof w === 'string' ? w === name : w.name === name)
            );
            
            if (!workerExists) {
                workers[dept].push({
                    name: name,
                    position: position,
                    date: new Date().toLocaleDateString()
                });
                addedCount++;
            } else {
                errors.push(`${name} already exists in ${dept}`);
            }
        }
    });
    
    if (addedCount > 0) {
        localStorage.setItem("workers", JSON.stringify(workers));
        alert(`Added ${addedCount} worker(s) to ${dept} department`);
        loadManpowerList();
        populateDeptFilter();
        initializeBulkAdd(); // Reset form
        document.getElementById("bulkDept").value = "";
    }
    
    if (errors.length > 0) {
        alert("Some workers were not added:\n" + errors.join("\n"));
    }
}

// EXPORT TO EXCEL
function exportToExcel() {
    const deptFilter = document.getElementById("deptFilter").value;
    const data = [];
    
    // Add header
    data.push(["Name", "Position", "Department", "Date Added"]);
    
    // Collect data
    Object.keys(workers).forEach(dept => {
        if (deptFilter !== "all" && dept !== deptFilter) return;
        
        workers[dept].forEach(workerObj => {
            const worker = typeof workerObj === 'object' ? workerObj : { name: workerObj, position: 'N/A', date: 'N/A' };
            data.push([
                worker.name,
                worker.position || 'N/A',
                dept,
                worker.date || 'N/A'
            ]);
        });
    });
    
    if (data.length <= 1) {
        alert("No data to export");
        return;
    }
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(data);
    
    // Auto-size columns
    const colWidths = [
        { wch: 20 }, // Name
        { wch: 25 }, // Position
        { wch: 20 }, // Department
        { wch: 15 }  // Date
    ];
    ws['!cols'] = colWidths;
    
    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, "Manpower");
    
    // Generate filename with current date
    const date = new Date().toISOString().split('T')[0];
    const filename = `manpower_export_${date}.xlsx`;
    
    // Save file
    XLSX.writeFile(wb, filename);
    alert(`Exported to ${filename}`);
}

// ADD WORKER
function addWorker() {
    const name = document.getElementById("newName").value;
    const dept = document.getElementById("newDept").value;
    const position = document.getElementById("newPosition").value;

    if (!name) return alert("Enter worker name");
    if (!dept) return alert("Enter department name");
    if (!position) return alert("Enter position/role");

    // Create department if it doesn't exist
    if (!workers[dept]) {
        workers[dept] = [];
    }

    // Check if worker already exists in that department
    const workerExists = workers[dept].some(w => 
        (typeof w === 'string' ? w === name : w.name === name)
    );
    if (workerExists) return alert("Worker already exists in this department");

    // Store worker as object with metadata
    workers[dept].push({
        name: name,
        position: position,
        date: new Date().toLocaleDateString()
    });
    localStorage.setItem("workers", JSON.stringify(workers));

    document.getElementById("newName").value = "";
    document.getElementById("newDept").value = "";
    document.getElementById("newPosition").value = "";
    alert("Worker added!");
    loadManpowerList();
    populateDeptFilter();
}