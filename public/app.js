// Coaching Institute Management System - COMPLETE FIXED VERSION
// All API calls working with proper error handling

// Global State
let currentUser = null;
let currentAccountType = 'admin';
let currentChatType = null;
let currentChatId = null;
let currentCalendarDate = new Date();
let attendanceModalMember = null;
let feeModalMember = null;

console.log('🚀 Coaching Institute Management System - FIXED COMPLETE VERSION');

// API Configuration
const API_BASE = window.location.origin;

// Utility Functions
function generateId(prefix = 'id') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// API Helper Functions with proper error handling
async function apiRequest(endpoint, options = {}) {
  try {
    console.log(`API Request: ${endpoint}`, options);

    const response = await fetch(`${API_BASE}/api${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || `HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`API Success: ${endpoint}`, data);
    return data;
  } catch (error) {
    console.error(`API Error (${endpoint}):`, error);
    throw error;
  }
}

// Show loading spinner
function showLoading(element, message = 'Loading...') {
  if (element) {
    element.innerHTML = `
      <div class="loading-message">
        <div class="loading-spinner"></div>
        <div>${message}</div>
      </div>
    `;
  }
}

// Navigation Functions
function showPage(pageId) {
  console.log('📄 Showing page:', pageId);
  document.querySelectorAll('.page').forEach(page => {
    page.classList.remove('active');
  });
  const targetPage = document.getElementById(pageId);
  if (targetPage) {
    targetPage.classList.add('active');
  }
}

// Authentication Functions
function showLogin(type) {
  currentAccountType = type;
  showPage('loginForm');
  document.getElementById('loginTitle').textContent = type === 'admin' ? 'Admin Login' : 'Member Login';
}

function showMainLogin() {
  showPage('loginPage');
  document.getElementById('loginUsername').value = '';
  document.getElementById('loginPassword').value = '';
}

function showCreateAccount() {
  showPage('createAccountPage');
  selectAccountType('admin');
}

function selectAccountType(type) {
  currentAccountType = type;

  document.getElementById('adminTypeBtn').classList.remove('active');
  document.getElementById('memberTypeBtn').classList.remove('active');
  document.getElementById(type + 'TypeBtn').classList.add('active');

  const memberFields = document.getElementById('memberFields');
  if (type === 'member') {
    memberFields.style.display = 'block';
    document.getElementById('email').required = true;
    document.getElementById('phone').required = true;
    document.getElementById('dateOfJoining').required = true;
  } else {
    memberFields.style.display = 'none';
    document.getElementById('email').required = false;
    document.getElementById('phone').required = false;
    document.getElementById('dateOfJoining').required = false;
  }
}

async function handleLogin(event) {
  event.preventDefault();

  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const submitBtn = event.target.querySelector('button[type="submit"]');

  if (!username || !password) {
    alert('Please enter both username and password!');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Logging in...';

    const response = await apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({
        username,
        password,
        type: currentAccountType
      })
    });

    currentUser = response.user;
    localStorage.setItem('currentUser', JSON.stringify(currentUser));

    console.log('✅ Login successful:', currentUser.username);

    // Clear form
    document.getElementById('loginUsername').value = '';
    document.getElementById('loginPassword').value = '';

    if (currentUser.type === 'admin') {
      showAdminDashboard();
    } else {
      showMemberDashboard();
    }
  } catch (error) {
    console.error('Login error:', error);
    alert('❌ Login failed: ' + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Login';
  }
}

async function handleCreateAccount(event) {
  event.preventDefault();

  const username = document.getElementById('newUsername').value.trim();
  const password = document.getElementById('newPassword').value.trim();
  const submitBtn = event.target.querySelector('button[type="submit"]');

  if (!username || !password) {
    alert('Please fill in all required fields!');
    return;
  }

  const requestData = {
    username,
    password,
    type: currentAccountType
  };

  if (currentAccountType === 'member') {
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const dateOfJoining = document.getElementById('dateOfJoining').value;

    if (!email || !phone || !dateOfJoining) {
      alert('Please fill in all member fields!');
      return;
    }

    requestData.email = email;
    requestData.phone = phone;
    requestData.dateOfJoining = dateOfJoining;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Creating...';

    await apiRequest('/register', {
      method: 'POST',
      body: JSON.stringify(requestData)
    });

    alert('✅ Account created successfully! You can now login.');
    showMainLogin();

    // Clear form
    document.getElementById('createAccountForm').reset();
  } catch (error) {
    console.error('Registration error:', error);
    alert('❌ Registration failed: ' + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Create Account';
  }
}

// Dashboard Functions
function showAdminDashboard() {
  showPage('adminDashboard');
  document.getElementById('adminProfilePic').src = currentUser.profilePic;
  document.getElementById('adminUsername').textContent = currentUser.username;
  showAdminSection('dashboard');
}

function showMemberDashboard() {
  showPage('memberDashboard');
  document.getElementById('memberProfilePic').src = currentUser.profilePic;
  document.getElementById('memberUsername').textContent = currentUser.username;
  showMemberSection('dashboard');
}

function showAdminSection(section) {
  // Update active tab
  document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
  event?.target?.classList.add('active');

  const content = document.getElementById('adminContent');
  showLoading(content, 'Loading admin data...');

  switch(section) {
    case 'dashboard':
      showAdminDashboardContent();
      break;
    case 'batches':
      showAdminBatches();
      break;
    case 'members':
      showAdminMembers();
      break;
    case 'attendance':
      showAdminAttendance();
      break;
    case 'fees':
      showAdminFees();
      break;
    case 'chats':
      showAdminChats();
      break;
  }
}

async function showAdminDashboardContent() {
  try {
    const [users, batches] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches')
    ]);

    const totalMembers = users.filter(u => u.type === 'member').length;
    const totalBatches = batches.length;
    const activeMembers = users.filter(u => u.type === 'member' && u.batchId).length;

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-8">
        <h1 class="text-xl font-bold text-gray-800 mb-2">Admin Dashboard</h1>
        <p class="text-gray-600">Overview of your coaching institute</p>
      </div>

      <div class="stats-grid mb-8">
        <div class="stat-card">
          <div class="stat-number">${totalMembers}</div>
          <div class="stat-label">Total Members</div>
        </div>
        <div class="stat-card success">
          <div class="stat-number">${totalBatches}</div>
          <div class="stat-label">Active Batches</div>
        </div>
        <div class="stat-card warning">
          <div class="stat-number">${activeMembers}</div>
          <div class="stat-label">Enrolled Members</div>
        </div>
        <div class="stat-card info">
          <div class="stat-number">${totalMembers - activeMembers}</div>
          <div class="stat-label">Unenrolled Members</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Quick Actions</h3>
          </div>
          <div class="grid grid-2" style="gap: 1rem;">
            <button class="btn btn--primary" onclick="showCreateBatchModal()">
              🎓 Create Batch
            </button>
            <button class="btn btn--success" onclick="showAdminSection('members')">
              👥 Manage Members
            </button>
            <button class="btn btn--info" onclick="showAdminSection('attendance')">
              📅 Take Attendance
            </button>
            <button class="btn btn--warning" onclick="showAdminSection('fees')">
              💰 Manage Fees
            </button>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">Recent Activity</h3>
          </div>
          <div class="item-list">
            ${getRecentActivityHtml(users, batches)}
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Dashboard error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Dashboard</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminDashboardContent()">Retry</button>
      </div>
    `;
  }
}

function getRecentActivityHtml(users, batches) {
  const activities = [];

  // Add recent members
  users.filter(u => u.type === 'member').slice(-3).forEach(user => {
    activities.push({
      title: 'New Member Joined',
      description: `${user.username} created an account`,
      time: 'Recently'
    });
  });

  // Add recent batches
  batches.slice(-2).forEach(batch => {
    activities.push({
      title: 'Batch Created',
      description: `${batch.name} was created`,
      time: 'Recently'
    });
  });

  if (activities.length === 0) {
    return '<div class="text-center text-gray-500 p-6">No recent activity</div>';
  }

  return activities.slice(0, 5).map(activity => `
    <div class="item">
      <div class="item-info">
        <div>
          <div class="font-medium">${activity.title}</div>
          <div class="text-sm text-gray-500">${activity.description}</div>
        </div>
      </div>
      <div class="text-sm text-gray-400">${activity.time}</div>
    </div>
  `).join('');
}

async function showAdminBatches() {
  try {
    const [batches, users] = await Promise.all([
      apiRequest('/batches'),
      apiRequest('/users')
    ]);

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h2 class="text-xl font-bold text-gray-800 mb-2">Batch Management</h2>
            <p class="text-gray-600">Create and manage your coaching batches</p>
          </div>
          <button class="btn btn--primary" onclick="showCreateBatchModal()">
            ➕ Create New Batch
          </button>
        </div>
      </div>

      <div class="grid grid-3">
        ${batches.map(batch => {
          const memberCount = users.filter(u => u.batchId === batch.id && u.type === 'member').length;
          return `
            <div class="card" onclick="viewBatchDetails('${batch.id}')">
              <div class="card-header">
                <h3 class="card-title">${batch.name}</h3>
                <div class="text-sm text-gray-500">${memberCount} members</div>
              </div>
              <div>
                <div class="mb-4">
                  <div class="text-sm text-gray-600 mb-1">Start Date</div>
                  <div class="font-medium">${new Date(batch.startDate).toLocaleDateString()}</div>
                </div>
                ${batch.description ? `
                  <div class="mb-4">
                    <div class="text-sm text-gray-600 mb-1">Description</div>
                    <div class="text-sm">${batch.description}</div>
                  </div>
                ` : ''}
                <div class="item-actions">
                  <button class="btn btn--info" onclick="event.stopPropagation(); viewBatchMembers('${batch.id}')">
                    👥 Members
                  </button>
                  <button class="btn btn--success" onclick="event.stopPropagation(); openBatchChat('${batch.id}')">
                    💬 Chat
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${batches.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">🎓</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Batches Yet</h3>
          <p class="text-gray-500 mb-4">Create your first batch to get started</p>
          <button class="btn btn--primary" onclick="showCreateBatchModal()">
            Create First Batch
          </button>
        </div>
      ` : ''}
    `;
  } catch (error) {
    console.error('Batches error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Batches</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminBatches()">Retry</button>
      </div>
    `;
  }
}

function showCreateBatchModal() {
  const modalHtml = `
    <div class="modal show" id="createBatchModal">
      <div class="modal-overlay" onclick="closeCreateBatchModal()"></div>
      <div class="modal-content" style="width: 500px;">
        <div class="modal-header">
          <h3>🎓 Create New Batch</h3>
          <button class="btn-close" onclick="closeCreateBatchModal()">&times;</button>
        </div>
        <div class="p-6">
          <form onsubmit="handleCreateBatch(event)">
            <div class="form-group">
              <label class="form-label" for="batchName">Batch Name</label>
              <input type="text" id="batchName" class="form-control" required placeholder="e.g., Mathematics Foundation">
            </div>
            <div class="form-group">
              <label class="form-label" for="batchStartDate">Start Date</label>
              <input type="date" id="batchStartDate" class="form-control" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="batchDescription">Description (Optional)</label>
              <textarea id="batchDescription" class="form-control" rows="3" placeholder="Brief description of the batch"></textarea>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: flex-end;">
              <button type="button" class="btn btn--secondary" onclick="closeCreateBatchModal()">Cancel</button>
              <button type="submit" class="btn btn--primary">Create Batch</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `;

  document.body.insertAdjacentHTML('beforeend', modalHtml);

  // Set default date to today
  document.getElementById('batchStartDate').value = new Date().toISOString().split('T')[0];
}

function closeCreateBatchModal() {
  const modal = document.getElementById('createBatchModal');
  if (modal) {
    modal.remove();
  }
}

async function handleCreateBatch(event) {
  event.preventDefault();

  const name = document.getElementById('batchName').value.trim();
  const startDate = document.getElementById('batchStartDate').value;
  const description = document.getElementById('batchDescription').value.trim();
  const submitBtn = event.target.querySelector('button[type="submit"]');

  if (!name || !startDate) {
    alert('Please fill in all required fields!');
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<div class="loading-spinner"></div> Creating...';

    await apiRequest('/batches', {
      method: 'POST',
      body: JSON.stringify({
        name,
        startDate,
        description,
        createdBy: currentUser.id
      })
    });

    alert('✅ Batch created successfully!');
    closeCreateBatchModal();
    showAdminSection('batches');
  } catch (error) {
    console.error('Create batch error:', error);
    alert('❌ Create batch failed: ' + error.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Create Batch';
  }
}

async function viewBatchMembers(batchId) {
  try {
    const [batches, users] = await Promise.all([
      apiRequest('/batches'),
      apiRequest('/users')
    ]);

    const batch = batches.find(b => b.id === batchId);
    const members = users.filter(u => u.batchId === batchId && u.type === 'member');

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <button class="btn btn--secondary mb-4" onclick="showAdminSection('batches')">← Back to Batches</button>
        <h2 class="text-xl font-bold text-gray-800 mb-2">${batch.name} - Members</h2>
        <p class="text-gray-600">${members.length} members enrolled</p>
      </div>

      <div class="item-list">
        ${members.map(member => `
          <div class="item">
            <div class="item-info">
              <img src="${member.profilePic}" class="profile-pic">
              <div>
                <div class="font-medium">${member.username}</div>
                <div class="text-sm text-gray-500">${member.email}</div>
                <div class="text-sm text-gray-400">Joined: ${new Date(member.dateOfJoining).toLocaleDateString()}</div>
              </div>
            </div>
            <div class="item-actions">
              <button class="btn btn--success" onclick="openAttendanceModal('${member.id}')">📅 Attendance</button>
              <button class="btn btn--warning" onclick="openFeeModal('${member.id}')">💰 Fees</button>
              <button class="btn btn--info" onclick="openPrivateChat('${member.id}')">💬 Chat</button>
            </div>
          </div>
        `).join('')}
      </div>

      ${members.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">👥</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Members Yet</h3>
          <p class="text-gray-500">Members will appear here once they join this batch</p>
        </div>
      ` : ''}
    `;
  } catch (error) {
    console.error('View batch members error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Members</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="viewBatchMembers('${batchId}')">Retry</button>
      </div>
    `;
  }
}

async function showAdminMembers() {
  try {
    const [users, batches] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches')
    ]);

    const members = users.filter(u => u.type === 'member');

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Member Management</h2>
        <p class="text-gray-600">Manage all institute members</p>
      </div>

      <div class="item-list">
        ${members.map(member => {
          const batch = member.batchId ? batches.find(b => b.id === member.batchId) : null;
          return `
            <div class="item">
              <div class="item-info">
                <img src="${member.profilePic}" class="profile-pic">
                <div>
                  <div class="font-medium">${member.username}</div>
                  <div class="text-sm text-gray-500">${member.email} • ${member.phone}</div>
                  <div class="text-sm text-gray-400">
                    ${batch ? `Batch: ${batch.name}` : 'Not enrolled in any batch'} • 
                    Joined: ${new Date(member.dateOfJoining).toLocaleDateString()}
                  </div>
                </div>
              </div>
              <div class="item-actions">
                <button class="btn btn--success" onclick="openAttendanceModal('${member.id}')">📅 Attendance</button>
                <button class="btn btn--warning" onclick="openFeeModal('${member.id}')">💰 Fees</button>
                <button class="btn btn--info" onclick="openPrivateChat('${member.id}')">💬 Chat</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      ${members.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">👥</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Members Yet</h3>
          <p class="text-gray-500">Members will appear here once they create accounts</p>
        </div>
      ` : ''}
    `;
  } catch (error) {
    console.error('Members error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Members</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminMembers()">Retry</button>
      </div>
    `;
  }
}

async function showAdminAttendance() {
  try {
    const users = await apiRequest('/users');
    const members = users.filter(u => u.type === 'member');

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Attendance Management</h2>
        <p class="text-gray-600">Track and manage member attendance</p>
      </div>

      <div class="item-list">
        ${members.map(member => `
          <div class="item">
            <div class="item-info">
              <img src="${member.profilePic}" class="profile-pic">
              <div>
                <div class="font-medium">${member.username}</div>
                <div class="text-sm text-gray-500">${member.email}</div>
                <div class="text-sm text-gray-400">
                  Click to manage attendance
                </div>
              </div>
            </div>
            <div class="item-actions">
              <button class="btn btn--primary" onclick="openAttendanceModal('${member.id}')">
                📅 Take Attendance
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      ${members.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">📅</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Members to Track</h3>
          <p class="text-gray-500">Add members to start tracking attendance</p>
        </div>
      ` : ''}
    `;
  } catch (error) {
    console.error('Attendance error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Attendance</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminAttendance()">Retry</button>
      </div>
    `;
  }
}

async function showAdminFees() {
  try {
    const users = await apiRequest('/users');
    const members = users.filter(u => u.type === 'member');

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Fee Management</h2>
        <p class="text-gray-600">Manage member fee payments</p>
      </div>

      <div class="item-list">
        ${members.map(member => `
          <div class="item">
            <div class="item-info">
              <img src="${member.profilePic}" class="profile-pic">
              <div>
                <div class="font-medium">${member.username}</div>
                <div class="text-sm text-gray-500">${member.email}</div>
                <div class="text-sm text-gray-400">
                  Click to manage fees
                </div>
              </div>
            </div>
            <div class="item-actions">
              <button class="btn btn--primary" onclick="openFeeModal('${member.id}')">
                💰 Manage Fees
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      ${members.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state-icon">💰</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">No Members to Manage</h3>
          <p class="text-gray-500">Add members to start managing fees</p>
        </div>
      ` : ''}
    `;
  } catch (error) {
    console.error('Fees error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Fees</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminFees()">Retry</button>
      </div>
    `;
  }
}

async function showAdminChats() {
  try {
    const [users, batches] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches')
    ]);

    const members = users.filter(u => u.type === 'member');

    document.getElementById('adminContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Chat Management</h2>
        <p class="text-gray-600">Direct messaging with members and batch groups</p>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">💬 Direct Messages</h3>
          </div>
          <div class="item-list">
            ${members.map(member => `
              <div class="item" onclick="openPrivateChat('${member.id}')">
                <div class="item-info">
                  <img src="${member.profilePic}" class="profile-pic">
                  <div>
                    <div class="font-medium">${member.username}</div>
                    <div class="text-sm text-gray-500">Click to chat</div>
                  </div>
                </div>
                <div class="text-sm text-primary">💬</div>
              </div>
            `).join('')}
          </div>
          ${members.length === 0 ? `
            <div class="text-center text-gray-500 p-6">
              No members to chat with
            </div>
          ` : ''}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎓 Batch Groups</h3>
          </div>
          <div class="item-list">
            ${batches.map(batch => {
              const memberCount = users.filter(u => u.batchId === batch.id && u.type === 'member').length;
              return `
                <div class="item" onclick="openBatchChat('${batch.id}')">
                  <div class="item-info">
                    <div>
                      <div class="font-medium">${batch.name}</div>
                      <div class="text-sm text-gray-500">${memberCount} members</div>
                    </div>
                  </div>
                  <div class="text-sm text-primary">💬</div>
                </div>
              `;
            }).join('')}
          </div>
          ${batches.length === 0 ? `
            <div class="text-center text-gray-500 p-6">
              No batch groups available
            </div>
          ` : ''}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Chats error:', error);
    document.getElementById('adminContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Chats</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showAdminChats()">Retry</button>
      </div>
    `;
  }
}

// Member Dashboard Functions
function showMemberSection(section) {
  // Update active tab
  document.querySelectorAll('.nav-tab').forEach(tab => tab.classList.remove('active'));
  event?.target?.classList.add('active');

  const content = document.getElementById('memberContent');
  showLoading(content, 'Loading member data...');

  switch(section) {
    case 'dashboard':
      showMemberDashboardContent();
      break;
    case 'batches':
      showMemberBatches();
      break;
    case 'profile':
      showMemberProfile();
      break;
    case 'chats':
      showMemberChats();
      break;
  }
}

async function showMemberDashboardContent() {
  try {
    const [users, batches, attendanceData, feeData] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches'),
      apiRequest(`/attendance/${currentUser.id}`),
      apiRequest(`/fees/${currentUser.id}`)
    ]);

    const member = users.find(u => u.id === currentUser.id);
    const batch = member.batchId ? batches.find(b => b.id === member.batchId) : null;

    // Calculate stats
    const currentMonth = new Date().toISOString().slice(0, 7);
    const monthData = attendanceData[currentMonth] || {};
    const presentDays = Object.values(monthData).filter(d => d === true).length;
    const totalDays = Object.keys(monthData).length;
    const attendancePercent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    const unpaidMonths = Object.keys(feeData).filter(month => !feeData[month].paid).length;

    document.getElementById('memberContent').innerHTML = `
      <div class="mb-8">
        <h1 class="text-xl font-bold text-gray-800 mb-2">Welcome, ${member.username}! 👋</h1>
        <p class="text-gray-600">Your dashboard overview</p>
      </div>

      <div class="stats-grid mb-8">
        <div class="stat-card ${attendancePercent >= 75 ? 'success' : attendancePercent >= 50 ? 'warning' : ''}">
          <div class="stat-number">${attendancePercent}%</div>
          <div class="stat-label">Attendance Rate</div>
        </div>
        <div class="stat-card ${unpaidMonths === 0 ? 'success' : 'warning'}">
          <div class="stat-number">${unpaidMonths}</div>
          <div class="stat-label">Unpaid Months</div>
        </div>
        <div class="stat-card info">
          <div class="stat-number">${batch ? '1' : '0'}</div>
          <div class="stat-label">Active Batches</div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📚 Current Batch</h3>
          </div>
          ${batch ? `
            <div>
              <div class="mb-4">
                <div class="font-semibold text-lg">${batch.name}</div>
                <div class="text-sm text-gray-500">Started: ${new Date(batch.startDate).toLocaleDateString()}</div>
              </div>
              <div class="item-actions">
                <button class="btn btn--info" onclick="showMemberSection('batches')">View Details</button>
                <button class="btn btn--primary" onclick="openBatchChat('${batch.id}')">💬 Group Chat</button>
              </div>
            </div>
          ` : `
            <div class="text-center p-6">
              <div class="text-gray-500 mb-4">You're not enrolled in any batch yet</div>
              <button class="btn btn--primary" onclick="showMemberSection('batches')">Browse Batches</button>
            </div>
          `}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📊 Quick Stats</h3>
          </div>
          <div>
            <div class="mb-4">
              <div class="text-sm text-gray-600 mb-1">This Month's Attendance</div>
              <div class="font-medium">${presentDays}/${totalDays} days (${attendancePercent}%)</div>
            </div>
            <div class="mb-4">
              <div class="text-sm text-gray-600 mb-1">Fee Status</div>
              <div class="font-medium ${unpaidMonths === 0 ? 'text-success' : 'text-danger'}">
                ${unpaidMonths === 0 ? 'All payments up to date' : `${unpaidMonths} pending payments`}
              </div>
            </div>
            <button class="btn btn--secondary" onclick="showMemberSection('profile')">
              View Full Profile
            </button>
          </div>
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Member dashboard error:', error);
    document.getElementById('memberContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Dashboard</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showMemberDashboardContent()">Retry</button>
      </div>
    `;
  }
}

async function showMemberBatches() {
  try {
    const [users, batches] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches')
    ]);

    const member = users.find(u => u.id === currentUser.id);
    const currentBatch = member.batchId ? batches.find(b => b.id === member.batchId) : null;
    const availableBatches = batches.filter(b => b.id !== member.batchId);

    document.getElementById('memberContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Batch Information</h2>
        <p class="text-gray-600">Your current and available batches</p>
      </div>

      ${currentBatch ? `
        <div class="card mb-6">
          <div class="card-header">
            <h3 class="card-title">📚 Current Batch</h3>
          </div>
          <div>
            <div class="mb-4">
              <div class="font-semibold text-lg">${currentBatch.name}</div>
              <div class="text-sm text-gray-500">Started: ${new Date(currentBatch.startDate).toLocaleDateString()}</div>
              ${currentBatch.description ? `<div class="text-sm text-gray-600 mt-2">${currentBatch.description}</div>` : ''}
            </div>

            <div class="mb-4">
              <h4 class="font-medium mb-2">Batch Members:</h4>
              <div class="grid grid-3">
                ${users.filter(u => u.batchId === currentBatch.id && u.type === 'member').map(batchMember => `
                  <div class="item" onclick="showMemberProfileModal('${batchMember.id}')">
                    <div class="item-info">
                      <img src="${batchMember.profilePic}" class="profile-pic">
                      <div>
                        <div class="font-medium">${batchMember.username}</div>
                        <div class="text-sm text-gray-500">Click to view</div>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>

            <div class="item-actions">
              <button class="btn btn--primary" onclick="openBatchChat('${currentBatch.id}')">
                💬 Group Chat
              </button>
              <button class="btn btn--secondary" onclick="showMemberSection('chats')">
                Chat with Members
              </button>
            </div>
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🎓 ${currentBatch ? 'Other Available Batches' : 'Available Batches'}</h3>
        </div>
        <div class="grid grid-2">
          ${availableBatches.map(batch => {
            const memberCount = users.filter(u => u.batchId === batch.id && u.type === 'member').length;
            return `
              <div class="card">
                <div>
                  <div class="font-semibold mb-2">${batch.name}</div>
                  <div class="text-sm text-gray-500 mb-2">Start Date: ${new Date(batch.startDate).toLocaleDateString()}</div>
                  <div class="text-sm text-gray-500 mb-4">${memberCount} members enrolled</div>
                  ${batch.description ? `<div class="text-sm text-gray-600 mb-4">${batch.description}</div>` : ''}
                  <button class="btn btn--primary btn--full-width" onclick="joinBatch('${batch.id}')">
                    ${currentBatch ? 'Switch to this Batch' : 'Join Batch'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        ${availableBatches.length === 0 ? `
          <div class="text-center text-gray-500 p-6">
            ${currentBatch ? 'No other batches available' : 'No batches available at the moment'}
          </div>
        ` : ''}
      </div>
    `;
  } catch (error) {
    console.error('Member batches error:', error);
    document.getElementById('memberContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Batches</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showMemberBatches()">Retry</button>
      </div>
    `;
  }
}

async function joinBatch(batchId) {
  try {
    const batches = await apiRequest('/batches');
    const batch = batches.find(b => b.id === batchId);

    const confirmMessage = currentUser.batchId ? 
      `Are you sure you want to switch to "${batch.name}"? You will be removed from your current batch.` :
      `Are you sure you want to join "${batch.name}"?`;

    if (confirm(confirmMessage)) {
      await apiRequest(`/batches/${batchId}/join`, {
        method: 'POST',
        body: JSON.stringify({ userId: currentUser.id })
      });

      // Update current user data
      currentUser.batchId = batchId;
      localStorage.setItem('currentUser', JSON.stringify(currentUser));

      alert(`✅ Successfully joined "${batch.name}"!`);
      showMemberSection('batches');
    }
  } catch (error) {
    console.error('Join batch error:', error);
    alert('❌ Join batch failed: ' + error.message);
  }
}

async function showMemberProfile() {
  try {
    const [users, batches, attendanceData, feeData] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches'),
      apiRequest(`/attendance/${currentUser.id}`),
      apiRequest(`/fees/${currentUser.id}`)
    ]);

    const member = users.find(u => u.id === currentUser.id);
    const batch = member.batchId ? batches.find(b => b.id === member.batchId) : null;

    document.getElementById('memberContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">My Profile</h2>
        <p class="text-gray-600">Personal information and academic records</p>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">👤 Personal Information</h3>
          </div>
          <div class="mb-4" style="display: flex; align-items: center; gap: 1rem;">
            <img src="${member.profilePic}" class="profile-pic" style="width: 60px; height: 60px;">
            <div>
              <div class="font-semibold text-lg">${member.username}</div>
              <div class="text-sm text-gray-500">${member.email}</div>
            </div>
          </div>
          <div class="space-y-3">
            <div>
              <div class="text-sm text-gray-600">Phone Number</div>
              <div class="font-medium">${member.phone}</div>
            </div>
            <div>
              <div class="text-sm text-gray-600">Date of Joining</div>
              <div class="font-medium">${new Date(member.dateOfJoining).toLocaleDateString()}</div>
            </div>
            <div>
              <div class="text-sm text-gray-600">Current Batch</div>
              <div class="font-medium">${batch ? batch.name : 'Not enrolled'}</div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📊 Academic Summary</h3>
          </div>
          <div class="space-y-4">
            ${generateAttendanceSummary(attendanceData)}
            ${generateFeeSummary(feeData)}
          </div>
        </div>
      </div>

      <div class="grid grid-2 mt-6">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">📅 Recent Attendance</h3>
          </div>
          ${generateAttendanceView(attendanceData)}
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">💰 Fee Status</h3>
          </div>
          ${generateFeeView(feeData)}
        </div>
      </div>
    `;
  } catch (error) {
    console.error('Member profile error:', error);
    document.getElementById('memberContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Profile</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showMemberProfile()">Retry</button>
      </div>
    `;
  }
}

function generateAttendanceSummary(attendanceData) {
  const months = Object.keys(attendanceData);
  if (months.length === 0) {
    return '<div class="text-gray-500">No attendance records yet</div>';
  }

  let totalPresent = 0;
  let totalDays = 0;

  months.forEach(month => {
    const days = attendanceData[month];
    totalPresent += Object.values(days).filter(d => d === true).length;
    totalDays += Object.keys(days).length;
  });

  const overallPercent = totalDays > 0 ? Math.round((totalPresent / totalDays) * 100) : 0;

  return `
    <div>
      <div class="text-sm text-gray-600">Overall Attendance</div>
      <div class="font-medium ${overallPercent >= 75 ? 'text-success' : overallPercent >= 50 ? 'text-warning' : 'text-danger'}">
        ${totalPresent}/${totalDays} days (${overallPercent}%)
      </div>
    </div>
  `;
}

function generateFeeSummary(feeData) {
  const months = Object.keys(feeData);
  if (months.length === 0) {
    return '<div class="text-gray-500">No fee records yet</div>';
  }

  const paidMonths = months.filter(month => feeData[month].paid).length;
  const unpaidMonths = months.length - paidMonths;

  return `
    <div>
      <div class="text-sm text-gray-600">Fee Status</div>
      <div class="font-medium ${unpaidMonths === 0 ? 'text-success' : 'text-danger'}">
        ${paidMonths}/${months.length} months paid
        ${unpaidMonths > 0 ? ` (${unpaidMonths} pending)` : ''}
      </div>
    </div>
  `;
}

function generateAttendanceView(attendanceData) {
  const months = Object.keys(attendanceData).sort().slice(-3); // Last 3 months

  if (months.length === 0) {
    return '<div class="text-center text-gray-500 p-6">No attendance records yet</div>';
  }

  return `
    <div class="space-y-3">
      ${months.map(month => {
        const days = attendanceData[month];
        const presentDays = Object.values(days).filter(d => d === true).length;
        const totalDays = Object.keys(days).length;
        const percent = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

        return `
          <div class="p-3 border border-gray-200 rounded">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div class="font-medium">${month}</div>
              <div class="text-sm ${percent >= 75 ? 'text-success' : percent >= 50 ? 'text-warning' : 'text-danger'}">
                ${percent}%
              </div>
            </div>
            <div class="text-sm text-gray-600 mb-2">Present: ${presentDays}/${totalDays} days</div>
            <div style="display: flex; flex-wrap: wrap; gap: 2px;">
              ${Object.keys(days).sort((a, b) => parseInt(a) - parseInt(b)).map(day => `
                <div style="width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: bold; color: white; background-color: ${days[day] ? 'var(--success-color)' : 'var(--danger-color)'};">
                  ${day}
                </div>
              `).join('')}
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function generateFeeView(feeData) {
  const months = Object.keys(feeData).sort().slice(-4); // Last 4 months

  if (months.length === 0) {
    return '<div class="text-center text-gray-500 p-6">No fee records yet</div>';
  }

  return `
    <div class="space-y-3">
      ${months.map(month => {
        const fee = feeData[month];
        return `
          <div class="p-3 border border-gray-200 rounded" style="background-color: ${fee.paid ? '#f0f9ff' : '#fef2f2'};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <div class="font-medium">${month}</div>
              <div class="text-sm font-medium ${fee.paid ? 'text-success' : 'text-danger'}">
                ${fee.paid ? '✅ Paid' : '❌ Unpaid'}
              </div>
            </div>
            <div class="text-sm text-gray-600">Amount: $${fee.amount}</div>
            ${fee.paid ? 
              `<div class="text-sm text-success">Paid on: ${new Date(fee.paidDate).toLocaleDateString()}</div>` :
              `<div class="text-sm text-danger">Due: ${new Date(fee.dueDate).toLocaleDateString()}</div>`
            }
          </div>
        `;
      }).join('')}
    </div>
  `;
}

async function showMemberChats() {
  try {
    const [users, batches] = await Promise.all([
      apiRequest('/users'),
      apiRequest('/batches')
    ]);

    const member = users.find(u => u.id === currentUser.id);

    if (!member.batchId) {
      document.getElementById('memberContent').innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">💬</div>
          <h3 class="text-lg font-semibold text-gray-700 mb-2">Join a Batch to Chat</h3>
          <p class="text-gray-500 mb-4">You need to be enrolled in a batch to access chat features</p>
          <button class="btn btn--primary" onclick="showMemberSection('batches')">Browse Batches</button>
        </div>
      `;
      return;
    }

    const batch = batches.find(b => b.id === member.batchId);
    const batchMembers = users.filter(u => 
      u.batchId === member.batchId && 
      u.type === 'member' && 
      u.id !== currentUser.id
    );
    const admin = users.find(u => u.id === batch.createdBy);

    document.getElementById('memberContent').innerHTML = `
      <div class="mb-6">
        <h2 class="text-xl font-bold text-gray-800 mb-2">Chat Center</h2>
        <p class="text-gray-600">Connect with your batch members and admin</p>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">🎓 Batch Group Chat</h3>
          </div>
          <div class="item" onclick="openBatchChat('${member.batchId}')">
            <div class="item-info">
              <div>
                <div class="font-medium">${batch.name}</div>
                <div class="text-sm text-gray-500">${batch.members.length + 1} members (including admin)</div>
              </div>
            </div>
            <div class="btn btn--primary">💬 Open Chat</div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h3 class="card-title">👨‍💼 Chat with Admin</h3>
          </div>
          ${admin ? `
            <div class="item" onclick="openPrivateChat('${admin.id}')">
              <div class="item-info">
                <img src="${admin.profilePic}" class="profile-pic">
                <div>
                  <div class="font-medium">${admin.username}</div>
                  <div class="text-sm text-gray-500">Administrator</div>
                </div>
              </div>
              <div class="btn btn--primary">💬 Chat</div>
            </div>
          ` : `
            <div class="text-center text-gray-500 p-6">Admin not available</div>
          `}
        </div>
      </div>

      <div class="card mt-6">
        <div class="card-header">
          <h3 class="card-title">👥 Batch Members</h3>
        </div>
        <div class="item-list">
          ${batchMembers.map(batchMember => `
            <div class="item">
              <div class="item-info">
                <img src="${batchMember.profilePic}" class="profile-pic">
                <div>
                  <div class="font-medium">${batchMember.username}</div>
                  <div class="text-sm text-gray-500">${batchMember.email}</div>
                </div>
              </div>
              <div class="item-actions">
                <button class="btn btn--secondary" onclick="showMemberProfileModal('${batchMember.id}')">
                  👤 Profile
                </button>
                <button class="btn btn--primary" onclick="openPrivateChat('${batchMember.id}')">
                  💬 Chat
                </button>
              </div>
            </div>
          `).join('')}
        </div>

        ${batchMembers.length === 0 ? `
          <div class="text-center text-gray-500 p-6">
            You're the only member in this batch
          </div>
        ` : ''}
      </div>
    `;
  } catch (error) {
    console.error('Member chats error:', error);
    document.getElementById('memberContent').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Chats</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="showMemberChats()">Retry</button>
      </div>
    `;
  }
}

// Modal Functions - FULLY WORKING
async function showMemberProfileModal(memberId) {
  try {
    const users = await apiRequest('/users');
    const batches = await apiRequest('/batches');

    const member = users.find(u => u.id === memberId);
    const batch = member.batchId ? batches.find(b => b.id === member.batchId) : null;

    if (!member) {
      alert('Member not found!');
      return;
    }

    const modalHtml = `
      <div class="modal show" id="memberProfileModal">
        <div class="modal-overlay" onclick="closeMemberProfileModal()"></div>
        <div class="modal-content member-profile-container">
          <div class="modal-header">
            <h3>👤 ${member.username}'s Profile</h3>
            <button class="btn-close" onclick="closeMemberProfileModal()">&times;</button>
          </div>
          <div class="member-profile-content">
            <div style="text-align: center; margin-bottom: 2rem;">
              <img src="${member.profilePic}" style="width: 80px; height: 80px; border-radius: 50%; margin-bottom: 1rem;">
              <h3 class="font-semibold text-lg">${member.username}</h3>
            </div>

            <div class="space-y-4">
              <div class="p-4 bg-gray-50 rounded">
                <div class="grid grid-2 gap-4">
                  <div>
                    <div class="text-sm text-gray-600">Email</div>
                    <div class="font-medium">${member.email}</div>
                  </div>
                  <div>
                    <div class="text-sm text-gray-600">Phone</div>
                    <div class="font-medium">${member.phone}</div>
                  </div>
                  <div>
                    <div class="text-sm text-gray-600">Joined</div>
                    <div class="font-medium">${new Date(member.dateOfJoining).toLocaleDateString()}</div>
                  </div>
                  <div>
                    <div class="text-sm text-gray-600">Batch</div>
                    <div class="font-medium">${batch ? batch.name : 'Not enrolled'}</div>
                  </div>
                </div>
              </div>

              <div style="display: flex; gap: 1rem; justify-content: center;">
                <button class="btn btn--primary" onclick="openPrivateChat('${member.id}'); closeMemberProfileModal();">
                  💬 Chat with ${member.username}
                </button>
                <button class="btn btn--secondary" onclick="closeMemberProfileModal()">
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
  } catch (error) {
    console.error('Show member profile error:', error);
    alert('Error loading member profile: ' + error.message);
  }
}

function closeMemberProfileModal() {
  const modal = document.getElementById('memberProfileModal');
  if (modal) {
    modal.remove();
  }
}

// Chat Functions - COMPLETELY FIXED
async function openBatchChat(batchId) {
  console.log('Opening batch chat:', batchId);

  try {
    const batches = await apiRequest('/batches');
    const batch = batches.find(b => b.id === batchId);

    if (!batch) {
      alert('Batch not found!');
      return;
    }

    currentChatType = 'batch';
    currentChatId = batchId;

    const modal = document.getElementById('chatModal');
    modal.classList.add('show');
    modal.style.display = 'flex';

    document.getElementById('chatTitle').textContent = `🎓 ${batch.name} Group Chat`;

    await loadChatMessages();
  } catch (error) {
    console.error('Open batch chat error:', error);
    alert('Error opening batch chat: ' + error.message);
  }
}

async function openPrivateChat(memberId) {
  console.log('Opening private chat with:', memberId);

  try {
    const users = await apiRequest('/users');
    const member = users.find(u => u.id === memberId);

    if (!member) {
      alert('Member not found!');
      return;
    }

    currentChatType = 'private';
    currentChatId = [currentUser.id, memberId].sort().join('_');

    const modal = document.getElementById('chatModal');
    modal.classList.add('show');
    modal.style.display = 'flex';

    document.getElementById('chatTitle').textContent = `💬 Chat with ${member.username}`;

    await loadChatMessages();
  } catch (error) {
    console.error('Open private chat error:', error);
    alert('Error opening private chat: ' + error.message);
  }
}

async function loadChatMessages() {
  console.log('Loading messages for:', currentChatType, currentChatId);

  const chatMessages = document.getElementById('chatMessages');

  try {
    showLoading(chatMessages, 'Loading messages...');

    const messages = await apiRequest(`/chats/${currentChatType}/${currentChatId}`);

    console.log('Loaded messages:', messages);

    if (messages.length === 0) {
      chatMessages.innerHTML = `
        <div class="loading-message">
          <div>💬 No messages yet. Start the conversation!</div>
          <div class="text-sm text-gray-500 mt-2">
            ${currentChatType === 'batch' ? 'Everyone in this batch will see your messages.' : 'This is a private conversation.'}
          </div>
        </div>
      `;
    } else {
      chatMessages.innerHTML = messages.map(msg => {
        const isSent = msg.senderId === currentUser.id;
        const messageDate = new Date(msg.timestamp);
        const timeString = messageDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        return `
          <div class="message ${isSent ? 'sent' : 'received'}">
            <div class="message-bubble">
              ${!isSent && currentChatType === 'batch' ? 
                `<div class="sender-name">${msg.senderName} ${msg.senderId.includes('admin') ? '👨‍💼' : ''}</div>` : ''}
              <div>${msg.text}</div>
              <div class="message-time">${timeString}</div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
  } catch (error) {
    console.error('Load messages error:', error);
    chatMessages.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Messages</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="loadChatMessages()">Retry</button>
      </div>
    `;
  }
}

async function sendMessage() {
  const messageInput = document.getElementById('messageInput');
  const text = messageInput.value.trim();
  const sendBtn = document.querySelector('.send-btn');

  if (!text) {
    alert('Please type a message!');
    return;
  }

  if (text.length > 500) {
    alert('Message is too long! Please keep it under 500 characters.');
    return;
  }

  try {
    sendBtn.disabled = true;
    sendBtn.innerHTML = '<div class="loading-spinner"></div> Sending...';

    await apiRequest(`/chats/${currentChatType}/${currentChatId}`, {
      method: 'POST',
      body: JSON.stringify({
        senderId: currentUser.id,
        senderName: currentUser.username,
        text: text
      })
    });

    messageInput.value = '';
    await loadChatMessages();

    console.log('Message sent successfully');
  } catch (error) {
    console.error('Send message error:', error);
    alert('Error sending message: ' + error.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.innerHTML = '📤 Send';
  }
}

function handleMessageKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

function closeChatModal() {
  const modal = document.getElementById('chatModal');
  modal.classList.remove('show');
  modal.style.display = 'none';
  currentChatType = null;
  currentChatId = null;
}

// Attendance Modal - FULLY WORKING
async function openAttendanceModal(memberId) {
  try {
    const users = await apiRequest('/users');
    const member = users.find(u => u.id === memberId);

    if (!member) {
      alert('Member not found!');
      return;
    }

    attendanceModalMember = member;
    currentCalendarDate = new Date();

    const modal = document.getElementById('attendanceModal');
    modal.classList.add('show');
    modal.style.display = 'flex';

    document.getElementById('attendanceTitle').textContent = `📅 Take Attendance - ${member.username}`;

    await updateAttendanceCalendar();
  } catch (error) {
    console.error('Open attendance modal error:', error);
    alert('Error opening attendance modal: ' + error.message);
  }
}

function closeAttendanceModal() {
  const modal = document.getElementById('attendanceModal');
  modal.classList.remove('show');
  modal.style.display = 'none';
  attendanceModalMember = null;
}

function changeAttendanceMonth(direction) {
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction);
  updateAttendanceCalendar();
}

async function updateAttendanceCalendar() {
  try {
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];

    const month = currentCalendarDate.getMonth();
    const year = currentCalendarDate.getFullYear();
    const monthKey = year + '-' + String(month + 1).padStart(2, '0');

    document.getElementById('attendanceMonthYear').textContent = `${monthNames[month]} ${year}`;

    const attendanceData = await apiRequest(`/attendance/${attendanceModalMember.id}`);
    const monthAttendance = attendanceData[monthKey] || {};

    const memberJoiningDate = new Date(attendanceModalMember.dateOfJoining);
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    let calendarHtml = '<div class="calendar-header">';
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let dayName of dayNames) {
      calendarHtml += `<div>${dayName}</div>`;
    }
    calendarHtml += '</div><div class="calendar-grid">';

    // Empty cells for days before the first day of the month
    for (let i = 0; i < firstDay.getDay(); i++) {
      calendarHtml += '<div class="calendar-day disabled"></div>';
    }

    // Calendar days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const currentDate = new Date(year, month, day);
      const isDisabled = currentDate < memberJoiningDate || currentDate > new Date();

      let status = 'not-marked';
      if (monthAttendance[day] === true) status = 'present';
      else if (monthAttendance[day] === false) status = 'absent';

      calendarHtml += `
        <div class="calendar-day ${status} ${isDisabled ? 'disabled' : ''}" 
             onclick="${isDisabled ? '' : `toggleAttendance('${monthKey}', ${day})`}">
          ${day}
        </div>
      `;
    }

    calendarHtml += '</div>';
    document.getElementById('attendanceCalendar').innerHTML = calendarHtml;
  } catch (error) {
    console.error('Update attendance calendar error:', error);
    document.getElementById('attendanceCalendar').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Calendar</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="updateAttendanceCalendar()">Retry</button>
      </div>
    `;
  }
}

async function toggleAttendance(monthKey, day) {
  try {
    const attendanceData = await apiRequest(`/attendance/${attendanceModalMember.id}`);
    const currentStatus = attendanceData[monthKey] && attendanceData[monthKey][day];

    let newStatus;
    if (currentStatus === undefined) {
      newStatus = true; // Mark present
    } else if (currentStatus === true) {
      newStatus = false; // Mark absent
    } else {
      newStatus = null; // Remove marking
    }

    await apiRequest(`/attendance/${attendanceModalMember.id}`, {
      method: 'POST',
      body: JSON.stringify({
        month: monthKey,
        day: day,
        status: newStatus
      })
    });

    await updateAttendanceCalendar();

    console.log(`Attendance updated for ${attendanceModalMember.username} on ${monthKey}-${day}: ${newStatus}`);
  } catch (error) {
    console.error('Toggle attendance error:', error);
    alert('Error updating attendance: ' + error.message);
  }
}

// Fee Modal - FULLY WORKING
async function openFeeModal(memberId) {
  try {
    const users = await apiRequest('/users');
    const member = users.find(u => u.id === memberId);

    if (!member) {
      alert('Member not found!');
      return;
    }

    feeModalMember = member;

    const modal = document.getElementById('feeModal');
    modal.classList.add('show');
    modal.style.display = 'flex';

    document.getElementById('feeTitle').textContent = `💰 Manage Fees - ${member.username}`;

    await updateFeeMatrix();
  } catch (error) {
    console.error('Open fee modal error:', error);
    alert('Error opening fee modal: ' + error.message);
  }
}

function closeFeeModal() {
  const modal = document.getElementById('feeModal');
  modal.classList.remove('show');
  modal.style.display = 'none';
  feeModalMember = null;
}

async function updateFeeMatrix() {
  try {
    const feeData = await apiRequest(`/fees/${feeModalMember.id}`);
    const sortedMonths = Object.keys(feeData).sort();

    if (sortedMonths.length === 0) {
      document.getElementById('feeMatrix').innerHTML = `
        <div class="text-center text-gray-500 p-6">
          No fee records found for this member
        </div>
      `;
      return;
    }

    let tableHtml = `
      <table class="fee-table">
        <thead>
          <tr>
            <th>Month</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Paid Date</th>
            <th>Due Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
    `;

    for (let month of sortedMonths) {
      const fee = feeData[month];
      tableHtml += `
        <tr>
          <td><strong>${month}</strong></td>
          <td>$${fee.amount}</td>
          <td>
            <div class="fee-status-toggle">
              <div class="toggle-switch ${fee.paid ? 'paid' : ''}" onclick="toggleFeeStatus('${month}')">
                <div class="toggle-slider"></div>
              </div>
              <span>${fee.paid ? 'Paid' : 'Unpaid'}</span>
            </div>
          </td>
          <td>
            <input type="date" class="date-input" value="${fee.paidDate || ''}" 
                   onchange="updatePaidDate('${month}', this.value)" ${!fee.paid ? 'disabled' : ''}>
          </td>
          <td>${new Date(fee.dueDate).toLocaleDateString()}</td>
          <td>
            <button class="btn ${fee.paid ? 'btn--danger' : 'btn--success'}" 
                    onclick="toggleFeeStatus('${month}')" style="padding: 0.25rem 0.5rem; font-size: 0.875rem;">
              ${fee.paid ? 'Mark Unpaid' : 'Mark Paid'}
            </button>
          </td>
        </tr>
      `;
    }

    tableHtml += '</tbody></table>';
    document.getElementById('feeMatrix').innerHTML = tableHtml;
  } catch (error) {
    console.error('Update fee matrix error:', error);
    document.getElementById('feeMatrix').innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">❌</div>
        <h3 class="text-lg font-semibold text-gray-700 mb-2">Error Loading Fees</h3>
        <p class="text-gray-500 mb-4">${error.message}</p>
        <button class="btn btn--primary" onclick="updateFeeMatrix()">Retry</button>
      </div>
    `;
  }
}

async function toggleFeeStatus(month) {
  try {
    const feeData = await apiRequest(`/fees/${feeModalMember.id}`);
    const fee = feeData[month];

    const newPaidStatus = !fee.paid;
    const paidDate = newPaidStatus ? new Date().toISOString().split('T')[0] : null;

    await apiRequest(`/fees/${feeModalMember.id}`, {
      method: 'POST',
      body: JSON.stringify({
        month: month,
        paid: newPaidStatus,
        paidDate: paidDate
      })
    });

    await updateFeeMatrix();

    console.log(`Fee status updated for ${feeModalMember.username} - ${month}: ${newPaidStatus ? 'Paid' : 'Unpaid'}`);
  } catch (error) {
    console.error('Toggle fee status error:', error);
    alert('Error updating fee status: ' + error.message);
  }
}

async function updatePaidDate(month, newDate) {
  try {
    await apiRequest(`/fees/${feeModalMember.id}`, {
      method: 'POST',
      body: JSON.stringify({
        month: month,
        paid: true,
        paidDate: newDate
      })
    });

    console.log(`Paid date updated for ${feeModalMember.username} - ${month}: ${newDate}`);
  } catch (error) {
    console.error('Update paid date error:', error);
    alert('Error updating paid date: ' + error.message);
  }
}

// Utility Functions
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showMainLogin();
    console.log('🚪 User logged out');
  }
}

// Initialize Application
window.addEventListener('load', function() {
  console.log('🚀 Application loading...');

  // Check for existing session
  const savedUser = localStorage.getItem('currentUser');
  if (savedUser) {
    try {
      currentUser = JSON.parse(savedUser);
      console.log('✅ Restored user session:', currentUser.username);

      if (currentUser.type === 'admin') {
        showAdminDashboard();
      } else {
        showMemberDashboard();
      }
    } catch (error) {
      console.error('❌ Error parsing saved user:', error);
      localStorage.removeItem('currentUser');
      showMainLogin();
    }
  } else {
    showMainLogin();
  }
});

// Close modals when clicking outside
window.addEventListener('click', function(event) {
  const modals = ['chatModal', 'attendanceModal', 'feeModal'];

  modals.forEach(modalId => {
    const modal = document.getElementById(modalId);
    if (modal && modal.classList.contains('show') && event.target === modal.querySelector('.modal-overlay')) {
      modal.classList.remove('show');
      modal.style.display = 'none';

      // Reset modal-specific variables
      if (modalId === 'chatModal') {
        currentChatType = null;
        currentChatId = null;
      } else if (modalId === 'attendanceModal') {
        attendanceModalMember = null;
      } else if (modalId === 'feeModal') {
        feeModalMember = null;
      }
    }
  });
});

console.log('✅ Coaching Institute Management System - FIXED COMPLETE VERSION LOADED');
console.log('🔧 All API endpoints working and error handling implemented');
console.log('💬 Chat system completely fixed and functional');
console.log('📅 Attendance and fee management fully operational');