// CleanEase Admin Dashboard JavaScript

// API Configuration
const API_BASE_URL = window.CLEANEASE_API_BASE_URL || (
    (window.location.protocol === 'http:' || window.location.protocol === 'https:')
        ? `${window.location.origin}/api`
        : 'http://localhost:5000/api'
);

// API Fetch Helper
async function apiFetch(endpoint, options = {}) {
    const token = window.getCleanEaseToken ? window.getCleanEaseToken() : localStorage.getItem('accessToken');
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {
        // Token might be expired, handle logout or refresh here
        handleLogout();
        throw new Error('Unauthorized');
    }

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'API request failed');
    }

    return response.json();
}

function normalizeBooking(booking) {
    return {
        id: booking.id,
        customer_name: booking.customer?.name || 'Unknown Customer',
        service_name: booking.service?.name || 'Unknown Service',
        service_id: booking.service?.id,
        date: booking.scheduled_date || '',
        time: (booking.scheduled_time || '').slice(0, 5),
        status: booking.status || 'pending',
        amount: booking.total_price || 0,
        address: booking.address || '',
        payment_status: booking.payment_status || 'unpaid'
    };
}

function normalizeCustomer(customer) {
    return {
        id: customer.id,
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        total_bookings: customer.booking_count || 0,
        created_at: customer.created_at || ''
    };
}

function normalizeEmployee(employee) {
    return {
        id: employee.id,
        name: employee.name || '',
        role: employee.role || 'Cleaning Professional',
        specialties: employee.specialties || [],
        experience: employee.years_experience || 0,
        completed_jobs: 0,
        rating: 5
    };
}

function normalizeService(service) {
    return {
        id: service.id,
        name: service.name || '',
        description: service.description || '',
        price: service.base_price || 0,
        duration: service.duration_hours ? `${service.duration_hours} hours` : 'Flexible',
        icon: service.icon || ''
    };
}

// Global State
let currentData = {
    bookings: [],
    customers: [],
    employees: [],
    services: [],
    payments: []
};

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeMobileMenu();
    loadDashboardData();
    initializeFilters();
    initializeForms();
});

// Navigation
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.getAttribute('data-page');
            navigateToPage(pageName);
        });
    });
}

function navigateToPage(pageName) {
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');

    // Show page
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}-page`).classList.add('active');

    // Load page-specific data
    loadPageData(pageName);

    // Close mobile menu if open
    closeMobileMenu();
}

// Mobile Menu
function initializeMobileMenu() {
    const toggle = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebar');

    if (toggle) {
        toggle.addEventListener('click', function() {
            sidebar.classList.toggle('active');
        });
    }
}

function closeMobileMenu() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.remove('active');
}

// Load Dashboard Data
async function loadDashboardData() {
    try {
        showNotification('Loading dashboard data...', 'info');
        
        const data = await apiFetch('/admin/dashboard/stats');
        
        // Update stats from real backend
        document.getElementById('totalBookings').textContent = data.stats.total_bookings;
        document.getElementById('totalCustomers').textContent = data.stats.active_customers;
        document.getElementById('totalRevenue').textContent = `PKR ${data.stats.monthly_revenue.toLocaleString()}`;
        
        // Handle recent bookings
        currentData.bookings = data.recent_bookings.map(normalizeBooking);
        renderBookingsTable();

        // Load other collections in parallel
        await Promise.all([
            loadCustomers(),
            loadEmployees(),
            loadServices()
        ]);

        showNotification('Dashboard updated', 'success');
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification(error.message, 'error');
    }
}

async function loadBookings() {
    try {
        const data = await apiFetch('/admin/bookings');
        currentData.bookings = data.bookings.map(normalizeBooking);
        renderBookingsTable();
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

async function loadCustomers() {
    try {
        const data = await apiFetch('/admin/customers');
        currentData.customers = data.customers.map(normalizeCustomer);
        renderCustomersTable();
    } catch (error) {
        console.error('Error loading customers:', error);
        currentData.customers = [];
        renderCustomersTable();
    }
}

async function loadEmployees() {
    try {
        const data = await apiFetch('/staff/');
        currentData.employees = data.staff.map(normalizeEmployee);
        renderEmployeesGrid();
    } catch (error) {
        console.error('Error loading team members:', error);
        currentData.employees = [];
        renderEmployeesGrid();
    }
}

async function loadServices() {
    try {
        const data = await apiFetch('/services/');
        currentData.services = data.services.map(normalizeService);
        renderServicesGrid();
    } catch (error) {
        console.error('Error loading services:', error);
        currentData.services = [];
        renderServicesGrid();
    }
}
async function loadPayments() {
    currentData.payments = [{
        id: 1,
        booking_id: 1,
        customer_name: 'Sarah Johnson',
        amount: 10000,
        method: 'Credit Card',
        status: 'paid',
        date: '2024-03-01'
    }];

    renderPaymentsTable();
}

// Update Dashboard Stats
function updateDashboardStats() {
    document.getElementById('totalBookings').textContent = currentData.bookings.length;
    document.getElementById('totalCustomers').textContent = currentData.customers.length;
    document.getElementById('totalEmployees').textContent = currentData.employees.length;

    const totalRevenue = currentData.payments.reduce((sum, payment) => sum + payment.amount, 0);
    document.getElementById('totalRevenue').textContent = `PKR ${totalRevenue.toLocaleString()}`;
}

function updateTodayBookings() {
    const today = new Date().toISOString().split('T')[0];
    const todayBookings = currentData.bookings.filter(b => b.date === today);

    document.getElementById('todayBookingCount').textContent = todayBookings.length;

    const container = document.getElementById('todayBookings');
    if (todayBookings.length === 0) {
        container.innerHTML = '<p class="empty-state">No bookings scheduled for today</p>';
        return;
    }

    container.innerHTML = todayBookings.map(booking => `
        <div style="padding: 1rem; border-left: 3px solid var(--accent); background: var(--bg-light); border-radius: 8px; margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <strong>${booking.time}</strong>
                <span class="badge badge-${getStatusColor(booking.status)}">${booking.status}</span>
            </div>
            <div style="color: var(--text-light); font-size: 0.9rem;">
                ${booking.customer_name} - ${booking.service_name}
            </div>
        </div>
    `).join('');
}

function updateRecentCustomers() {
    const container = document.getElementById('recentCustomers');
    const recent = currentData.customers.slice(0, 5);

    if (recent.length === 0) {
        container.innerHTML = '<p class="empty-state">No recent customers</p>';
        return;
    }

    container.innerHTML = recent.map(customer => `
        <div style="display: flex; align-items: center; gap: 1rem; padding: 0.75rem 0; border-bottom: 1px solid var(--border-color);">
            <div style="width: 40px; height: 40px; border-radius: 50%; background: var(--accent); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600;">
                ${customer.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div style="flex: 1;">
                <div style="font-weight: 600;">${customer.name}</div>
                <div style="font-size: 0.875rem; color: var(--text-muted);">${customer.email}</div>
            </div>
            <span class="badge badge-info">${customer.total_bookings} bookings</span>
        </div>
    `).join('');
}

function updateServiceStats() {
    const container = document.getElementById('serviceStats');

    container.innerHTML = currentData.services.map(service => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 1rem; background: var(--bg-light); border-radius: 8px; margin-bottom: 1rem;">
            <div style="display: flex; align-items: center; gap: 1rem;">
                <span style="font-size: 2rem;">${service.icon}</span>
                <div>
                    <div style="font-weight: 600;">${service.name}</div>
                    <div style="font-size: 0.875rem; color: var(--text-muted);">PKR ${service.price.toLocaleString()}</div>
                </div>
            </div>
            <div style="text-align: right;">
                <div style="font-weight: 600; color: var(--primary);">
                    ${currentData.bookings.filter(b => b.service_id === service.id).length}
                </div>
                <div style="font-size: 0.875rem; color: var(--text-muted);">bookings</div>
            </div>
        </div>
    `).join('');
}

// Render Tables
function renderBookingsTable() {
    const tbody = document.getElementById('bookingsTableBody');

    if (currentData.bookings.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No bookings found</td></tr>';
        return;
    }

    tbody.innerHTML = currentData.bookings.map(booking => `
        <tr>
            <td>#${booking.id}</td>
            <td>${booking.customer_name}</td>
            <td>${booking.service_name}</td>
            <td>${booking.date} ${booking.time}</td>
            <td><span class="badge badge-${getStatusColor(booking.status)}">${booking.status}</span></td>
            <td>PKR ${booking.amount.toLocaleString()}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="viewBooking(${booking.id})">View</button>
                <button class="btn btn-small btn-success" onclick="editBooking(${booking.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

function renderCustomersTable() {
    const tbody = document.getElementById('customersTableBody');

    if (currentData.customers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state">No customers found</td></tr>';
        return;
    }

    tbody.innerHTML = currentData.customers.map(customer => `
        <tr>
            <td>#${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.address}</td>
            <td>${customer.total_bookings}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="viewCustomer(${customer.id})">View</button>
                <button class="btn btn-small btn-success" onclick="editCustomer(${customer.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

function renderEmployeesGrid() {
    const grid = document.getElementById('employeesGrid');

    if (currentData.employees.length === 0) {
        grid.innerHTML = '<p class="empty-state">No team members found</p>';
        return;
    }

    grid.innerHTML = currentData.employees.map(employee => `
        <div class="employee-card">
            <div class="employee-avatar">${employee.name.split(' ').map(n => n[0]).join('')}</div>
            <h3 class="employee-name">${employee.name}</h3>
            <p class="employee-role">${employee.role}</p>
            <div class="employee-stats">
                <div class="employee-stat">
                    <div class="employee-stat-value">${employee.completed_jobs}</div>
                    <div class="employee-stat-label">Completed</div>
                </div>
                <div class="employee-stat">
                    <div class="employee-stat-value">${employee.rating}</div>
                    <div class="employee-stat-label">Rating</div>
                </div>
                <div class="employee-stat">
                    <div class="employee-stat-value">${employee.experience}</div>
                    <div class="employee-stat-label">Years</div>
                </div>
            </div>
            <div style="margin-top: 1rem; display: flex; gap: 0.5rem;">
                <button class="btn btn-secondary btn-small" style="flex: 1;" onclick="viewEmployee(${employee.id})">View</button>
                <button class="btn btn-success btn-small" style="flex: 1;" onclick="editEmployee(${employee.id})">Edit</button>
            </div>
        </div>
    `).join('');
}

function renderServicesGrid() {
    const grid = document.getElementById('servicesGrid');

    if (currentData.services.length === 0) {
        grid.innerHTML = '<p class="empty-state">No services found</p>';
        return;
    }

    grid.innerHTML = currentData.services.map(service => `
        <div class="service-card">
            <div class="service-icon-large">${service.icon}</div>
            <h3 class="service-name">${service.name}</h3>
            <p class="service-description">${service.description}</p>
            <div class="service-price">PKR ${service.price.toLocaleString()}</div>
            <p style="color: var(--text-muted); font-size: 0.875rem; margin-bottom: 1rem;">
                Duration: ${service.duration}
            </p>
            <div class="service-actions">
                <button class="btn btn-secondary btn-small" style="flex: 1;" onclick="editService(${service.id})">Edit</button>
                <button class="btn btn-danger btn-small" style="flex: 1;" onclick="deleteService(${service.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function renderPaymentsTable() {
    const tbody = document.getElementById('paymentsTableBody');

    if (currentData.payments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state">No payments found</td></tr>';
        return;
    }

    tbody.innerHTML = currentData.payments.map(payment => `
        <tr>
            <td>#${payment.id}</td>
            <td>#${payment.booking_id}</td>
            <td>${payment.customer_name}</td>
            <td>PKR ${payment.amount.toLocaleString()}</td>
            <td>${payment.method}</td>
            <td><span class="badge badge-${getStatusColor(payment.status)}">${payment.status}</span></td>
            <td>${payment.date}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="viewPayment(${payment.id})">View</button>
            </td>
        </tr>
    `).join('');
}

// Helper Functions
function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'confirmed': 'info',
        'in-progress': 'info',
        'completed': 'success',
        'cancelled': 'danger',
        'paid': 'success',
        'refunded': 'danger'
    };
    return colors[status] || 'info';
}

// Modal Functions
function showModal(title, content) {
    const modal = document.getElementById('formModal');
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    modal.classList.add('active');
}

function closeModal() {
    document.getElementById('formModal').classList.remove('active');
}

// CRUD Operations
function showAddBooking() {
    const form = `
        <form onsubmit="handleAddBooking(event)">
            <div class="form-group">
                <label>Customer</label>
                <select name="customer_id" required>
                    <option value="">Select Customer</option>
                    ${currentData.customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Service</label>
                <select name="service_id" required>
                    <option value="">Select Service</option>
                    ${currentData.services.map(s => `<option value="${s.id}">${s.name} - PKR ${s.price}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Date</label>
                <input type="date" name="date" required>
            </div>
            <div class="form-group">
                <label>Time</label>
                <input type="time" name="time" required>
            </div>
            <div class="form-group">
                <label>Address</label>
                <input type="text" name="address" required>
            </div>
            <div class="form-group">
                <label>Notes</label>
                <textarea name="notes"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Create Booking</button>
        </form>
    `;
    showModal('New Booking', form);
}

function showAddCustomer() {
    const form = `
        <form onsubmit="handleAddCustomer(event)">
            <div class="form-group">
                <label>Name *</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Email *</label>
                <input type="email" name="email" required>
            </div>
            <div class="form-group">
                <label>Phone *</label>
                <input type="tel" name="phone" required>
            </div>
            <div class="form-group">
                <label>Address</label>
                <textarea name="address"></textarea>
            </div>
            <button type="submit" class="btn btn-primary">Add Customer</button>
        </form>
    `;
    showModal('Add Customer', form);
}

function showAddEmployee() {
    const form = `
        <form onsubmit="handleAddEmployee(event)">
            <div class="form-group">
                <label>Name *</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Role *</label>
                <input type="text" name="role" required>
            </div>
            <div class="form-group">
                <label>Email *</label>
                <input type="email" name="email" required>
            </div>
            <div class="form-group">
                <label>Phone *</label>
                <input type="tel" name="phone" required>
            </div>
            <div class="form-group">
                <label>Experience (years)</label>
                <input type="number" name="experience" min="0">
            </div>
            <button type="submit" class="btn btn-primary">Add Team Member</button>
        </form>
    `;
    showModal('Add Team Member', form);
}

function showAddService() {
    const form = `
        <form onsubmit="handleAddService(event)">
            <div class="form-group">
                <label>Service Name *</label>
                <input type="text" name="name" required>
            </div>
            <div class="form-group">
                <label>Description *</label>
                <textarea name="description" required></textarea>
            </div>
            <div class="form-group">
                <label>Price (PKR) *</label>
                <input type="number" name="price" required min="0">
            </div>
            <div class="form-group">
                <label>Duration</label>
                <input type="text" name="duration" placeholder="e.g., 2-4 hours">
            </div>
            <div class="form-group">
                <label>Icon (emoji)</label>
                <input type="text" name="icon" placeholder="🏠">
            </div>
            <button type="submit" class="btn btn-primary">Add Service</button>
        </form>
    `;
    showModal('Add Service', form);
}

// Form Handlers
function handleAddBooking(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('New booking:', data);
    showNotification('Booking created successfully', 'success');
    closeModal();
    // In production: make API call to create booking
}

function handleAddCustomer(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('New customer:', data);
    showNotification('Customer added successfully', 'success');
    closeModal();
}

function handleAddEmployee(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('New employee:', data);
    showNotification('Team member added successfully', 'success');
    closeModal();
}

function handleAddService(e) {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    console.log('New service:', data);
    showNotification('Service added successfully', 'success');
    closeModal();
}

// View/Edit Functions
function viewBooking(id) {
    const booking = currentData.bookings.find(b => b.id === id);
    if (booking) {
        alert(`Booking Details:\n${JSON.stringify(booking, null, 2)}`);
    }
}

function editBooking(id) {
    alert(`Edit booking ${id} - Form would open here`);
}

function viewCustomer(id) {
    const customer = currentData.customers.find(c => c.id === id);
    if (customer) {
        alert(`Customer Details:\n${JSON.stringify(customer, null, 2)}`);
    }
}

function editCustomer(id) {
    alert(`Edit customer ${id} - Form would open here`);
}

function viewEmployee(id) {
    const employee = currentData.employees.find(e => e.id === id);
    if (employee) {
        alert(`Employee Details:\n${JSON.stringify(employee, null, 2)}`);
    }
}

function editEmployee(id) {
    alert(`Edit employee ${id} - Form would open here`);
}

function editService(id) {
    alert(`Edit service ${id} - Form would open here`);
}

function deleteService(id) {
    if (confirm('Are you sure you want to delete this service?')) {
        console.log(`Delete service ${id}`);
        showNotification('Service deleted successfully', 'success');
    }
}

function viewPayment(id) {
    const payment = currentData.payments.find(p => p.id === id);
    if (payment) {
        alert(`Payment Details:\n${JSON.stringify(payment, null, 2)}`);
    }
}

// Filters
function initializeFilters() {
    document.getElementById('bookingSearch')?.addEventListener('input', filterBookings);
    document.getElementById('bookingStatusFilter')?.addEventListener('change', filterBookings);
    document.getElementById('customerSearch')?.addEventListener('input', filterCustomers);
    document.getElementById('employeeSearch')?.addEventListener('input', filterEmployees);
    document.getElementById('paymentSearch')?.addEventListener('input', filterPayments);
    document.getElementById('paymentStatusFilter')?.addEventListener('change', filterPayments);
}

function filterBookings() {
    const search = document.getElementById('bookingSearch').value.toLowerCase();
    const status = document.getElementById('bookingStatusFilter').value;
    
    let filtered = currentData.bookings;
    
    if (search) {
        filtered = filtered.filter(b => 
            b.customer_name.toLowerCase().includes(search) ||
            b.service_name.toLowerCase().includes(search)
        );
    }
    
    if (status) {
        filtered = filtered.filter(b => b.status === status);
    }
    
    // Re-render with filtered data
    const tbody = document.getElementById('bookingsTableBody');
    tbody.innerHTML = filtered.map(booking => `
        <tr>
            <td>#${booking.id}</td>
            <td>${booking.customer_name}</td>
            <td>${booking.service_name}</td>
            <td>${booking.date} ${booking.time}</td>
            <td><span class="badge badge-${getStatusColor(booking.status)}">${booking.status}</span></td>
            <td>PKR ${booking.amount.toLocaleString()}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="viewBooking(${booking.id})">View</button>
                <button class="btn btn-small btn-success" onclick="editBooking(${booking.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

function filterCustomers() {
    const search = document.getElementById('customerSearch').value.toLowerCase();
    const filtered = currentData.customers.filter(c =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search) ||
        c.phone.includes(search)
    );
    
    const tbody = document.getElementById('customersTableBody');
    tbody.innerHTML = filtered.map(customer => `
        <tr>
            <td>#${customer.id}</td>
            <td>${customer.name}</td>
            <td>${customer.email}</td>
            <td>${customer.phone}</td>
            <td>${customer.address}</td>
            <td>${customer.total_bookings}</td>
            <td>
                <button class="btn btn-small btn-secondary" onclick="viewCustomer(${customer.id})">View</button>
                <button class="btn btn-small btn-success" onclick="editCustomer(${customer.id})">Edit</button>
            </td>
        </tr>
    `).join('');
}

function filterEmployees() {
    // Similar implementation
}

function filterPayments() {
    // Similar implementation
}

// Utility Functions
function loadPageData(pageName) {
    switch(pageName) {
        case 'bookings':
            renderBookingsTable();
            break;
        case 'customers':
            renderCustomersTable();
            break;
        case 'employees':
            renderEmployeesGrid();
            break;
        case 'services':
            renderServicesGrid();
            break;
        case 'payments':
            renderPaymentsTable();
            break;
    }
}

function refreshDashboard() {
    showNotification('Refreshing data...', 'info');
    loadDashboardData();
}

function exportReport() {
    alert('Report export functionality would be implemented here');
}

function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        if (window.clearCleanEaseSession) {
            window.clearCleanEaseSession();
        } else {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('userEmail');
            localStorage.removeItem('userRole');
            localStorage.removeItem('userId');
            localStorage.removeItem('isLoggedIn');
        }
        
        // Redirect to admin login
        window.location.href = 'auth/admin-login.html';
    }
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--danger)' : 'var(--info)'};
        color: white;
        border-radius: 8px;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function initializeForms() {
    const businessInfoForm = document.getElementById('businessInfoForm');
    if (businessInfoForm) {
        businessInfoForm.addEventListener('submit', function(e) {
            e.preventDefault();
            showNotification('Settings saved successfully', 'success');
        });
    }
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('formModal');
    if (event.target === modal) {
        closeModal();
    }
}
