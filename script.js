
// IT SUPPORT TICKET MANAGEMENT SYSTEM

// Load saved tickets from browser localStorage
let tickets = JSON.parse(localStorage.getItem("supportTickets")) || [];

// Generate unique ticket IDs
function generateTicketId() {
    return "TKT-" + Date.now().toString().slice(-6);
}

// Save tickets to localStorage
function saveTickets() {
    localStorage.setItem("supportTickets", JSON.stringify(tickets));
}

// Get form elements
const ticketForm = document.getElementById("ticketForm");
const employeeName = document.getElementById("employeeName");
const employeeEmail = document.getElementById("employeeEmail");
const ticketTitle = document.getElementById("ticketTitle");
const category = document.getElementById("category");
const priority = document.getElementById("priority");
const description = document.getElementById("description");

// Handle ticket creation
ticketForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const newTicket = {
        id: generateTicketId(),
        employee: employeeName.value.trim(),
        email: employeeEmail.value.trim(),
        title: ticketTitle.value.trim(),
        category: category.value,
        priority: priority.value,
        description: description.value.trim(),
        status: "Open",
        date: new Date().toLocaleDateString()
    };

    if (
        !newTicket.employee ||
        !newTicket.email ||
        !newTicket.title ||
        !newTicket.category ||
        !newTicket.priority ||
        !newTicket.description
    ) {
        alert("Please complete all fields.");
        return;
    }

    tickets.push(newTicket);

    saveTickets();
    displayTickets();
    updateDashboard();

    ticketForm.reset();

    alert("Support ticket created successfully! Ticket ID: " + newTicket.id);
});

// Display tickets in the table
function displayTickets() {
    const tableBody = document.getElementById("ticketTableBody");
    const emptyMessage = document.getElementById("emptyMessage");

    const searchTerm = document.getElementById("searchInput").value.toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;

    tableBody.innerHTML = "";

    const filteredTickets = tickets.filter(ticket => {
        const matchesSearch = [
            ticket.id,
            ticket.employee,
            ticket.title,
            ticket.category
        ].some(value => value.toLowerCase().includes(searchTerm));

        const matchesStatus =
            statusFilter === "All" || ticket.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    document.getElementById("ticketCount").textContent =
        filteredTickets.length + " tickets";

    emptyMessage.style.display =
        filteredTickets.length === 0 ? "block" : "none";

    filteredTickets.forEach(ticket => {
        const row = document.createElement("tr");

        const statusClass = {
            "Open": "status-open",
            "In Progress": "status-progress",
            "Resolved": "status-resolved"
        }[ticket.status];

        const priorityClass = {
            "Low": "priority-low",
            "Medium": "priority-medium",
            "High": "priority-high"
        }[ticket.priority];

        row.innerHTML = `
            <td>${escapeHTML(ticket.id)}</td>
            <td>${escapeHTML(ticket.employee)}</td>
            <td title="${escapeHTML(ticket.description)}">
                ${escapeHTML(ticket.title)}
            </td>
            <td>${escapeHTML(ticket.category)}</td>
            <td>
                <span class="priority ${priorityClass}">
                    ${escapeHTML(ticket.priority)}
                </span>
            </td>
            <td>
                <span class="status ${statusClass}">
                    ${escapeHTML(ticket.status)}
                </span>
            </td>
            <td>${escapeHTML(ticket.date)}</td>
            <td>
                <select
                    class="action-select"
                    onchange="updateTicketStatus('${ticket.id}', this.value)"
                    aria-label="Update status for ${escapeHTML(ticket.id)}"
                >
                    <option value="Open" ${ticket.status === "Open" ? "selected" : ""}>Open</option>
                    <option value="In Progress" ${ticket.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Resolved" ${ticket.status === "Resolved" ? "selected" : ""}>Resolved</option>
                </select>

                <button
                    class="delete-btn"
                    onclick="deleteTicket('${ticket.id}')"
                >
                    Delete
                </button>
            </td>
        `;

        tableBody.appendChild(row);
    });
}

// Escape user input before inserting it into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// Update ticket status
function updateTicketStatus(ticketId, newStatus) {
    const ticket = tickets.find(item => item.id === ticketId);

    if (!ticket) return;

    ticket.status = newStatus;

    saveTickets();
    displayTickets();
    updateDashboard();
}

// Delete a ticket
function deleteTicket(ticketId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this support ticket?"
    );

    if (!confirmDelete) return;

    tickets = tickets.filter(ticket => ticket.id !== ticketId);

    saveTickets();
    displayTickets();
    updateDashboard();
}

// Update dashboard statistics
function updateDashboard() {
    const total = tickets.length;

    const open = tickets.filter(
        ticket => ticket.status === "Open"
    ).length;

    const progress = tickets.filter(
        ticket => ticket.status === "In Progress"
    ).length;

    const resolved = tickets.filter(
        ticket => ticket.status === "Resolved"
    ).length;

    document.getElementById("totalTickets").textContent = total;
    document.getElementById("openTickets").textContent = open;
    document.getElementById("progressTickets").textContent = progress;
    document.getElementById("resolvedTickets").textContent = resolved;
}

// Search functionality
document.getElementById("searchInput").addEventListener(
    "input",
    displayTickets
);

// Filter tickets by status
document.getElementById("statusFilter").addEventListener(
    "change",
    displayTickets
);

// Initial application display
displayTickets();
updateDashboard();
