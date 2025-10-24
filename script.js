// ===================================
// INSURANCE CLAIM SYSTEM - JAVASCRIPT
// ===================================

// Initialize data storage using localStorage
let policyholders = JSON.parse(localStorage.getItem('policyholders')) || [];
let policies = JSON.parse(localStorage.getItem('policies')) || [];
let claims = JSON.parse(localStorage.getItem('claims')) || [];
let agents = JSON.parse(localStorage.getItem('agents')) || [];

// Initialize IDs
let nextPolicyholderID = parseInt(localStorage.getItem('nextPolicyholderID')) || 1;
let nextPolicyID = parseInt(localStorage.getItem('nextPolicyID')) || 1;
let nextClaimID = parseInt(localStorage.getItem('nextClaimID')) || 1;
let nextAgentID = parseInt(localStorage.getItem('nextAgentID')) || 1;

// Tab Switching Function
function showTab(tabName) {
    // Hide all tabs
    const tabs = document.querySelectorAll('.tab-content');
    tabs.forEach(tab => tab.classList.remove('active'));

    // Remove active class from all buttons
    const btns = document.querySelectorAll('.tab-btn');
    btns.forEach(btn => btn.classList.remove('active'));

    // Show selected tab
    document.getElementById(tabName).classList.add('active');

    // Add active class to clicked button
    event.target.classList.add('active');

    // Load data for the tab
    loadTabData(tabName);
}

// Load data when tab is opened
function loadTabData(tabName) {
    switch(tabName) {
        case 'policyholders':
            displayPolicyholders();
            break;
        case 'policies':
            displayPolicies();
            break;
        case 'claims':
            displayClaims();
            break;
        case 'agents':
            displayAgents();
            break;
    }
}

// ===================================
// POLICYHOLDERS MANAGEMENT
// ===================================

document.getElementById('policyholderForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const policyholder = {
        id: nextPolicyholderID++,
        name: document.getElementById('ph_name').value,
        dob: document.getElementById('ph_dob').value,
        contact: document.getElementById('ph_contact').value,
        email: document.getElementById('ph_email').value,
        address: document.getElementById('ph_address').value,
        created_date: new Date().toISOString().split('T')[0]
    };

    policyholders.push(policyholder);
    saveData();
    displayPolicyholders();
    showMessage('success', 'Policyholder added successfully!');
    this.reset();
});

function displayPolicyholders() {
    const container = document.getElementById('policyholdersTable');

    if (policyholders.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No policyholders found</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>DOB</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Address</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    policyholders.forEach(ph => {
        html += `
            <tr>
                <td>${ph.id}</td>
                <td>${ph.name}</td>
                <td>${ph.dob}</td>
                <td>${ph.contact}</td>
                <td>${ph.email || '-'}</td>
                <td>${ph.address || '-'}</td>
                <td>
                    <button class="action-btn btn-delete" onclick="deletePolicyholder(${ph.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function deletePolicyholder(id) {
    if (confirm('Are you sure you want to delete this policyholder?')) {
        policyholders = policyholders.filter(ph => ph.id !== id);
        saveData();
        displayPolicyholders();
        showMessage('success', 'Policyholder deleted successfully!');
    }
}

// ===================================
// POLICIES MANAGEMENT
// ===================================

document.getElementById('policyForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const policy = {
        id: nextPolicyID++,
        policyholder_id: parseInt(document.getElementById('pol_policyholder_id').value),
        agent_id: parseInt(document.getElementById('pol_agent_id').value) || null,
        policy_type: document.getElementById('pol_type').value,
        premium: parseFloat(document.getElementById('pol_premium').value),
        coverage_amount: parseFloat(document.getElementById('pol_coverage').value),
        start_date: document.getElementById('pol_start').value,
        end_date: document.getElementById('pol_end').value,
        status: 'Active'
    };

    // Validate policyholder exists
    const phExists = policyholders.find(ph => ph.id === policy.policyholder_id);
    if (!phExists) {
        showMessage('error', 'Policyholder ID does not exist!');
        return;
    }

    policies.push(policy);
    saveData();
    displayPolicies();
    showMessage('success', 'Policy added successfully!');
    this.reset();
});

function displayPolicies() {
    const container = document.getElementById('policiesTable');

    if (policies.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No policies found</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Policy ID</th>
                    <th>Policyholder</th>
                    <th>Type</th>
                    <th>Premium</th>
                    <th>Coverage</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    policies.forEach(pol => {
        const ph = policyholders.find(p => p.id === pol.policyholder_id);
        const phName = ph ? ph.name : 'Unknown';

        html += `
            <tr>
                <td>${pol.id}</td>
                <td>${phName}</td>
                <td>${pol.policy_type}</td>
                <td>₹${pol.premium.toLocaleString('en-IN')}</td>
                <td>₹${pol.coverage_amount.toLocaleString('en-IN')}</td>
                <td>${pol.start_date}</td>
                <td>${pol.end_date}</td>
                <td><span class="status status-${pol.status.toLowerCase()}">${pol.status}</span></td>
                <td>
                    <button class="action-btn btn-delete" onclick="deletePolicy(${pol.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function deletePolicy(id) {
    if (confirm('Are you sure you want to delete this policy?')) {
        policies = policies.filter(pol => pol.id !== id);
        saveData();
        displayPolicies();
        showMessage('success', 'Policy deleted successfully!');
    }
}

// ===================================
// CLAIMS MANAGEMENT
// ===================================

document.getElementById('claimForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const claim = {
        id: nextClaimID++,
        policy_id: parseInt(document.getElementById('cl_policy_id').value),
        claim_date: document.getElementById('cl_date').value,
        claim_amount: parseFloat(document.getElementById('cl_amount').value),
        status: document.getElementById('cl_status').value,
        approved_amount: 0,
        settlement_date: null,
        remarks: document.getElementById('cl_remarks').value
    };

    // Validate policy exists
    const polExists = policies.find(pol => pol.id === claim.policy_id);
    if (!polExists) {
        showMessage('error', 'Policy ID does not exist!');
        return;
    }

    claims.push(claim);
    saveData();
    displayClaims();
    showMessage('success', 'Claim filed successfully!');
    this.reset();
});

function displayClaims(filterStatus = 'all') {
    const container = document.getElementById('claimsTable');

    let filteredClaims = claims;
    if (filterStatus !== 'all') {
        filteredClaims = claims.filter(c => c.status === filterStatus);
    }

    if (filteredClaims.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No claims found</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Claim ID</th>
                    <th>Policy ID</th>
                    <th>Policyholder</th>
                    <th>Claim Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Remarks</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    filteredClaims.forEach(claim => {
        const pol = policies.find(p => p.id === claim.policy_id);
        const ph = pol ? policyholders.find(p => p.id === pol.policyholder_id) : null;
        const phName = ph ? ph.name : 'Unknown';

        html += `
            <tr>
                <td>${claim.id}</td>
                <td>${claim.policy_id}</td>
                <td>${phName}</td>
                <td>${claim.claim_date}</td>
                <td>₹${claim.claim_amount.toLocaleString('en-IN')}</td>
                <td><span class="status status-${claim.status.toLowerCase()}">${claim.status}</span></td>
                <td>${claim.remarks || '-'}</td>
                <td>
                    <button class="action-btn btn-delete" onclick="deleteClaim(${claim.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function filterClaims() {
    const filterValue = document.getElementById('claimStatusFilter').value;
    displayClaims(filterValue);
}

function deleteClaim(id) {
    if (confirm('Are you sure you want to delete this claim?')) {
        claims = claims.filter(c => c.id !== id);
        saveData();
        displayClaims();
        showMessage('success', 'Claim deleted successfully!');
    }
}

// ===================================
// AGENTS MANAGEMENT
// ===================================

document.getElementById('agentForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const agent = {
        id: nextAgentID++,
        agent_name: document.getElementById('ag_name').value,
        phone: document.getElementById('ag_phone').value,
        email: document.getElementById('ag_email').value,
        commission_rate: parseFloat(document.getElementById('ag_commission').value),
        joining_date: document.getElementById('ag_joining').value,
        status: 'Active'
    };

    agents.push(agent);
    saveData();
    displayAgents();
    showMessage('success', 'Agent added successfully!');
    this.reset();
});

function displayAgents() {
    const container = document.getElementById('agentsTable');

    if (agents.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No agents found</p></div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Agent ID</th>
                    <th>Name</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Commission %</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    agents.forEach(agent => {
        html += `
            <tr>
                <td>${agent.id}</td>
                <td>${agent.agent_name}</td>
                <td>${agent.phone}</td>
                <td>${agent.email || '-'}</td>
                <td>${agent.commission_rate}%</td>
                <td>${agent.joining_date}</td>
                <td><span class="status status-${agent.status.toLowerCase()}">${agent.status}</span></td>
                <td>
                    <button class="action-btn btn-delete" onclick="deleteAgent(${agent.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

function deleteAgent(id) {
    if (confirm('Are you sure you want to delete this agent?')) {
        agents = agents.filter(a => a.id !== id);
        saveData();
        displayAgents();
        showMessage('success', 'Agent deleted successfully!');
    }
}

// ===================================
// UTILITY FUNCTIONS
// ===================================

function saveData() {
    localStorage.setItem('policyholders', JSON.stringify(policyholders));
    localStorage.setItem('policies', JSON.stringify(policies));
    localStorage.setItem('claims', JSON.stringify(claims));
    localStorage.setItem('agents', JSON.stringify(agents));
    localStorage.setItem('nextPolicyholderID', nextPolicyholderID);
    localStorage.setItem('nextPolicyID', nextPolicyID);
    localStorage.setItem('nextClaimID', nextClaimID);
    localStorage.setItem('nextAgentID', nextAgentID);
}

function showMessage(type, message) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${type}`;
    msgDiv.textContent = message;

    const container = document.querySelector('.tab-content.active');
    container.insertBefore(msgDiv, container.firstChild);

    setTimeout(() => {
        msgDiv.remove();
    }, 3000);
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', function() {
    displayPolicyholders();
});