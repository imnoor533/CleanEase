/**
 * CleanEase API Client
 * JavaScript library for frontend integration with the backend API
 */

class CleanEaseAPI {
    constructor(baseURL = 'http://localhost:5000/api') {
        this.baseURL = baseURL;
        this.token = localStorage.getItem('access_token');
    }

    // Helper method to make requests
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const config = {
            ...options,
            headers
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || data.message || 'Request failed');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }

    // Set authentication token
    setToken(token) {
        this.token = token;
        localStorage.setItem('access_token', token);
    }

    // Clear authentication token
    clearToken() {
        this.token = null;
        localStorage.removeItem('access_token');
    }

    // ==================== AUTH ENDPOINTS ====================

    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });

        if (data.access_token) {
            this.setToken(data.access_token);
        }

        return data;
    }

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        if (data.access_token) {
            this.setToken(data.access_token);
        }

        return data;
    }

    async logout() {
        this.clearToken();
    }

    async getCurrentUser() {
        return await this.request('/auth/me');
    }

    async updateProfile(profileData) {
        return await this.request('/auth/me', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    }

    async changePassword(oldPassword, newPassword) {
        return await this.request('/auth/change-password', {
            method: 'POST',
            body: JSON.stringify({
                old_password: oldPassword,
                new_password: newPassword
            })
        });
    }

    // ==================== BOOKING ENDPOINTS ====================

    async createBooking(bookingData) {
        return await this.request('/bookings/', {
            method: 'POST',
            body: JSON.stringify(bookingData)
        });
    }

    async getMyBookings(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/bookings/?${params}`);
    }

    async getBooking(bookingId) {
        return await this.request(`/bookings/${bookingId}`);
    }

    async updateBooking(bookingId, updateData) {
        return await this.request(`/bookings/${bookingId}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    }

    async cancelBooking(bookingId) {
        return await this.request(`/bookings/${bookingId}/cancel`, {
            method: 'POST'
        });
    }

    // ==================== SERVICE ENDPOINTS ====================

    async getServices() {
        return await this.request('/services/');
    }

    async getService(serviceId) {
        return await this.request(`/services/${serviceId}`);
    }

    // ==================== REVIEW ENDPOINTS ====================

    async getReviews(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/reviews/?${params}`);
    }

    async submitReview(reviewData) {
        return await this.request('/reviews/', {
            method: 'POST',
            body: JSON.stringify(reviewData)
        });
    }

    // ==================== CONTACT ENDPOINTS ====================

    async submitContactForm(contactData) {
        return await this.request('/contact/', {
            method: 'POST',
            body: JSON.stringify(contactData)
        });
    }

    // ==================== STAFF ENDPOINTS ====================

    async getStaff() {
        return await this.request('/staff/');
    }

    async getStaffMember(staffId) {
        return await this.request(`/staff/${staffId}`);
    }

    // ==================== ADMIN ENDPOINTS ====================

    async getDashboardStats() {
        return await this.request('/admin/dashboard/stats');
    }

    async getAllBookings(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/admin/bookings?${params}`);
    }

    async updateBookingAdmin(bookingId, updateData) {
        return await this.request(`/admin/bookings/${bookingId}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
        });
    }

    async deleteBooking(bookingId) {
        return await this.request(`/admin/bookings/${bookingId}`, {
            method: 'DELETE'
        });
    }

    async getAllCustomers(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/admin/customers?${params}`);
    }

    async getCustomer(customerId) {
        return await this.request(`/admin/customers/${customerId}`);
    }

    async createService(serviceData) {
        return await this.request('/admin/services', {
            method: 'POST',
            body: JSON.stringify(serviceData)
        });
    }

    async updateService(serviceId, serviceData) {
        return await this.request(`/admin/services/${serviceId}`, {
            method: 'PUT',
            body: JSON.stringify(serviceData)
        });
    }

    async deleteService(serviceId) {
        return await this.request(`/admin/services/${serviceId}`, {
            method: 'DELETE'
        });
    }

    async getContactMessages(filters = {}) {
        const params = new URLSearchParams(filters);
        return await this.request(`/admin/messages?${params}`);
    }

    async updateMessageStatus(messageId, status) {
        return await this.request(`/admin/messages/${messageId}`, {
            method: 'PUT',
            body: JSON.stringify({ status })
        });
    }
}

// Create global instance
const api = new CleanEaseAPI();

// ==================== USAGE EXAMPLES ====================

/*

// Example 1: User Registration
async function registerUser() {
    try {
        const result = await api.register({
            email: 'user@example.com',
            password: 'securepassword',
            name: 'John Doe',
            phone: '(555) 123-4567'
        });
        console.log('Registration successful:', result.user);
        // User is now logged in, token is stored automatically
    } catch (error) {
        console.error('Registration failed:', error.message);
    }
}

// Example 2: User Login
async function loginUser() {
    try {
        const result = await api.login('user@example.com', 'password123');
        console.log('Login successful:', result.user);
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } catch (error) {
        console.error('Login failed:', error.message);
        alert('Invalid email or password');
    }
}

// Example 3: Create Booking
async function createBooking() {
    try {
        const booking = await api.createBooking({
            service_id: 1,
            scheduled_date: '2024-03-25',
            scheduled_time: '10:00',
            address: '123 Main St, City',
            home_size: '1000-2000 sq ft',
            bedrooms: 3,
            bathrooms: 2,
            total_price: 15000,
            frequency: 'one-time',
            special_instructions: 'Please bring eco-friendly products'
        });
        console.log('Booking created:', booking);
        alert('Booking created successfully!');
    } catch (error) {
        console.error('Booking failed:', error.message);
        alert('Failed to create booking');
    }
}

// Example 4: Get User's Bookings
async function loadMyBookings() {
    try {
        const result = await api.getMyBookings({ status: 'pending', page: 1 });
        console.log('My bookings:', result.bookings);
        // Display bookings in UI
        displayBookings(result.bookings);
    } catch (error) {
        console.error('Failed to load bookings:', error.message);
    }
}

// Example 5: Submit Contact Form
async function submitContact(formData) {
    try {
        await api.submitContactForm({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            subject: formData.subject,
            message: formData.message
        });
        alert('Message sent successfully!');
        // Clear form
    } catch (error) {
        console.error('Failed to send message:', error.message);
        alert('Failed to send message');
    }
}

// Example 6: Admin - Get Dashboard Stats
async function loadDashboardStats() {
    try {
        const stats = await api.getDashboardStats();
        console.log('Dashboard stats:', stats);
        // Update dashboard UI
        updateDashboard(stats);
    } catch (error) {
        console.error('Failed to load stats:', error.message);
    }
}

// Example 7: Submit Review
async function submitReview(bookingId, rating, comment) {
    try {
        await api.submitReview({
            booking_id: bookingId,
            rating: rating,
            comment: comment
        });
        alert('Review submitted successfully!');
    } catch (error) {
        console.error('Failed to submit review:', error.message);
    }
}

// Example 8: Load Services for Booking Form
async function loadServices() {
    try {
        const result = await api.getServices();
        const services = result.services;
        
        // Populate service dropdown
        const select = document.getElementById('serviceSelect');
        services.forEach(service => {
            const option = document.createElement('option');
            option.value = service.id;
            option.textContent = `${service.name} - PKR ${service.base_price}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Failed to load services:', error.message);
    }
}

*/