import api from './axios';

// Get all doctors
export const getAllDoctors = () => api.get('/doctors');

// Availability management
export const updateAvailability = (data) => api.put('/doctors/availability', data);
export const getAvailability = () => api.get('/doctors/availability');
export const getDoctorAvailability = (doctorId) => {
  // Use the existing doctors endpoint and filter by ID
  return api.get('/doctors').then(response => {
    const doctor = response.data.doctors.find(d => d._id === doctorId);
    if (!doctor) {
      throw new Error('Doctor not found');
    }
    return {
      data: {
        availability: {
          doctorName: doctor.name,
          isAvailable: doctor.isAvailable,
          availability: doctor.availability
        }
      }
    };
  });
};

// Review management
export const getDoctorReviews = () => api.get('/doctors/reviews');
export const respondToReview = (data) => api.post('/doctors/reviews/respond', data);

// =========================
// Admin functions for managing doctors

// Get all doctors (admin view)
export const getAllDoctorsAdmin = async () => {
  try {
    // Use direct endpoint without authentication
    const response = await fetch('http://localhost:5000/api/admin/doctors?t=' + Date.now());
    const data = await response.json();
    return { data };
  } catch (error) {
    console.error('❌ getAllDoctorsAdmin error:', error);
    throw error;
  }
};

// Create new doctor
export const createDoctor = async (data) => {
  console.log('🔍 Calling createDoctor...', data);
  try {
    const response = await fetch('http://localhost:5000/api/admin/doctors', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    console.log('✅ createDoctor response:', result);
    return { data: result };
  } catch (error) {
    console.error('❌ createDoctor error:', error);
    throw error;
  }
};

// Update doctor

// Delete doctor
export const deleteDoctor = async (id) => {
  console.log('🔍 Calling deleteDoctor...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/doctors/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('✅ deleteDoctor response:', data);
    return { data };
  } catch (error) {
    console.error('❌ deleteDoctor error:', error);
    throw error;
  }
};

// Toggle doctor status
export const toggleDoctorStatus = (id) => api.patch(`/doctors/admin/${id}/toggle`);

// Check if doctor can be deleted
export const canDeleteDoctor = async (id) => {
  console.log('🔍 Checking if doctor can be deleted...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/doctors/${id}/can-delete`);
    const data = await response.json();
    console.log('✅ canDeleteDoctor response:', data);
    return { data };
  } catch (error) {
    console.error('❌ canDeleteDoctor error:', error);
    throw error;
  }
};

// Freeze doctor account
export const freezeDoctor = async (id) => {
  console.log('🔍 Freezing doctor account...', id);
  try {
    const response = await fetch(`http://localhost:5000/api/admin/doctors/${id}/freeze`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    const data = await response.json();
    console.log('✅ freezeDoctor response:', data);
    return { data };
  } catch (error) {
    console.error('❌ freezeDoctor error:', error);
    throw error;
  }
};
