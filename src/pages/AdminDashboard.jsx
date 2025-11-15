import React, { useState, useContext, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import api from '../api/axios';
import AddDoctorModal from '../components/AddDoctorModal';
import Toast from '../components/Toast';
import ConfirmationModal from '../components/ConfirmationModal';
import AdminNotifications from '../components/AdminNotifications';
import { getAllDoctorsAdmin, deleteDoctor, toggleDoctorStatus, canDeleteDoctor, freezeDoctor } from '../api/doctor';
import { getAllUsers, deleteUser, canDeleteUser, freezeUser } from '../api/users';
import { getAllBookings, createBooking } from '../api/booking';

import { 
  Users, 
  Stethoscope, 
  Calendar, 
  MessageSquare, 
  Settings, 
  Plus, 
  Trash2, 
  Edit, 
  Eye, 
  Search,
  Filter,
  Download,
  BarChart3,
  Activity,
  DollarSign,
  Shield,
  XCircle,
  LogOut,
  ChevronDown,
  RefreshCw,
  UserPlus,
  AlertTriangle,
  CreditCard,
  Pencil,
  Info,
  Bell
} from 'lucide-react';
import WalletEditForm from '../components/WalletEditForm';

const AdminDashboard = () => {
  const { t } = useTranslation();
  const { user, logout } = useContext(AuthContext);
  
  // Debug: Log user info
  useEffect(() => {
    console.log('🔍 Admin Dashboard - Current user:', user);
    console.log('🔍 Admin Dashboard - User role:', user?.role);
    console.log('🔍 Admin Dashboard - Token:', localStorage.getItem('token'));
  }, [user]);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showAddDoctorModal, setShowAddDoctorModal] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmingDelete, setConfirmingDelete] = useState(null); // { type: 'doctor' | 'user', id: string }
  const [bookingCheck, setBookingCheck] = useState(null); // { type: 'doctor' | 'user', id: string, data: object }
  // Wallet removed
  const [selectedUser, setSelectedUser] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [showEditDoctorModal, setShowEditDoctorModal] = useState(false);
  const [doctorToEdit, setDoctorToEdit] = useState(null);
  const [editDoctorForm, setEditDoctorForm] = useState({ price: '' });
  const [doctorInfo, setDoctorInfo] = useState(null); // for info tooltip/modal
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoForm, setPromoForm] = useState({ amount: '', reason: '', expiresInDays: 30 });
  const [isCreatingPromo, setIsCreatingPromo] = useState(false);
  const [promoSearchTerm, setPromoSearchTerm] = useState('');
  const [showCreateBookingModal, setShowCreateBookingModal] = useState(false);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);
  const [createBookingForm, setCreateBookingForm] = useState({
    userId: '',
    doctorId: '',
    service: 'General Consultation',
    date: '',
    time: '',
    locationAddress: '',
    notes: '',
    patientName: '',
    patientPhone: '',
    patientAge: '',
    patientGender: 'male',
    chiefComplaint: '',
    symptoms: ''
  });
  
  // Real data state
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDoctors: 0,
    totalBookings: 0,
    totalRevenue: 0,
    pendingBookings: 0,
    activeDoctors: 0
  });
  const [doctors, setDoctors] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  
  // Supervisor management state
  const [supervisors, setSupervisors] = useState([]);
  const [showCreateSupervisorModal, setShowCreateSupervisorModal] = useState(false);
  const [isCreatingSupervisor, setIsCreatingSupervisor] = useState(false);
  const [createSupervisorForm, setCreateSupervisorForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    assignedDoctors: []
  });
  const [supervisorSearchTerm, setSupervisorSearchTerm] = useState('');
  const [supervisorFilterStatus, setSupervisorFilterStatus] = useState('all');
  const [loadingData, setLoadingData] = useState(true);
  const [showEditSupervisorDoctorsModal, setShowEditSupervisorDoctorsModal] = useState(false);
  const [selectedSupervisor, setSelectedSupervisor] = useState(null);
  const [editSupervisorDoctorsForm, setEditSupervisorDoctorsForm] = useState({
    assignedDoctors: []
  });

  // Handle logout
  const handleLogout = () => {
    setShowLogoutConfirm(true);
    setShowDropdown(false);
  };

  const confirmLogout = () => {
    logout();
    navigate('/login');
    setShowLogoutConfirm(false);
  };

  // Fetch all data on component mount
  useEffect(() => {
    fetchAllData();
    fetchSupervisors();
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showDropdown && !event.target.closest('.relative')) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  const fetchAllData = async () => {
    try {
      setLoadingData(true);
      
      
      // Check if user is admin
      if (!user || user.role !== 'admin') {
        console.error('❌ User is not admin:', user);
        setToast({
          message: 'Access denied: Admin privileges required',
          type: 'error'
        });
        return;
      }

      
      
      // Test each API call individually
      const doctorsRes = await getAllDoctorsAdmin();
      const usersRes = await getAllUsers();
      const bookingsRes = await getAllBookings();
      // Fetch reviews (admin scope). Try multiple common endpoints
      let reviewsRes;
      const reviewPaths = [
        '/admin/reviews',
        '/reviews/admin/all',
        '/reviews/admin',
        '/reviews/all',
        '/reviews'
      ];
      for (const p of reviewPaths) {
        try {
          const res = await api.get(p, { params: { t: Date.now() } });
          // Accept shapes: {reviews: []} | {data: []} | []
          const arr = res?.data?.reviews || res?.data?.data || res?.data;
          if (Array.isArray(arr)) {
            reviewsRes = { data: { reviews: arr } };
            console.log('✅ Reviews fetched from', p, 'count:', arr.length);
            break;
          }
        } catch (err) {
          console.warn('⚠️ Reviews endpoint failed:', p, err?.response?.status);
        }
      }
      if (!reviewsRes) {
        reviewsRes = { data: { reviews: [] } };
        console.warn('ℹ️ No reviews endpoint responded. Showing empty state.');
      }
        // Wallet removed



      setDoctors(doctorsRes.data.doctors || []);
      setUsers(usersRes.data.users || []);
      const bookingsList = bookingsRes.data.bookings || [];
      setBookings(bookingsList);
      let fetchedReviews = reviewsRes?.data?.reviews || reviewsRes?.data || [];
      if (!Array.isArray(fetchedReviews)) fetchedReviews = [];
      // Fallback: derive real reviews from bookings data if review endpoints returned none
      if (fetchedReviews.length === 0 && bookingsList.length) {
        const derived = bookingsList
          .map(b => {
            const r = b.review || {};
            const rating = r.rating ?? b.rating;
            const comment = r.comment ?? b.reviewComment ?? b.comment;
            if (rating == null && !comment) return null;
            return {
              _id: r._id || `rv-${b._id}`,
              userName: b.patientName,
              doctorName: b.doctorName,
              user: b.userId ? { _id: b.userId?._id || b.userId, name: b.patientName } : undefined,
              doctor: b.doctorId ? { _id: b.doctorId?._id || b.doctorId, name: b.doctorName } : undefined,
              rating: typeof rating === 'number' ? rating : undefined,
              comment: comment || '',
              createdAt: r.createdAt || b.completedAt || b.updatedAt || b.createdAt
            };
          })
          .filter(Boolean);
        fetchedReviews = derived;
      }
      setReviews(fetchedReviews);
      // Wallet removed

      // Calculate stats
      const activeDoctors = doctorsRes.data.doctors?.filter(d => d.isAvailable)?.length || 0;
      const pendingBookings = bookingsRes.data.bookings?.filter(b => b.status === 'pending')?.length || 0;
      const totalRevenue = bookingsRes.data.bookings?.reduce((sum, b) => sum + (b.amount || 0), 0) || 0;

      setStats({
        totalUsers: usersRes.data.users?.length || 0,
        totalDoctors: doctorsRes.data.doctors?.length || 0,
        totalBookings: bookingsRes.data.bookings?.length || 0,
        totalRevenue,
        pendingBookings,
        activeDoctors
      });



    } catch (error) {
      console.error('Error fetching data:', error);
      setToast({
        message: `Failed to load dashboard data: ${error.response?.data?.error || error.message}`,
        type: 'error'
      });
    } finally {
      setLoadingData(false);
    }
  };

  // Wallet removed

  // Wallet removed

  const openPromoModal = (user) => {
    setSelectedUser(user);
    setPromoForm({ amount: '', reason: '', expiresInDays: 30 });
    setShowPromoModal(true);
  };

  const createPromotion = async () => {
    if (!selectedUser?._id) return;
    if (!promoForm.amount) {
      setToast({ message: 'Please enter amount', type: 'error' });
      return;
    }
    try {
      setIsCreatingPromo(true);
      // Try primary admin route; if it fails, use fallback like wallet endpoints
      await api.post('/promocodes/admin/create', {
        userId: selectedUser._id,
        amount: Number(promoForm.amount),
        reason: promoForm.reason,
        expiresInDays: Number(promoForm.expiresInDays) || 30
      }).catch(async (e) => {
        // Fallback to server-side helper route
        await api.post('/admin/promotions/create', {
          userId: selectedUser._id,
          amount: Number(promoForm.amount),
          reason: promoForm.reason,
          expiresInDays: Number(promoForm.expiresInDays) || 30
        }).catch(async () => {
          // User-centric fallback (wallet-style)
          try {
            await api.post(`/users/${selectedUser._id}/promotions`, {
              amount: Number(promoForm.amount),
              reason: promoForm.reason,
              expiresInDays: Number(promoForm.expiresInDays) || 30
            });
          } catch (err) {
            // Ensure promotions array exists then retry once
            try {
              await api.post(`/users/${selectedUser._id}/promotions/init`);
              await api.post(`/users/${selectedUser._id}/promotions`, {
                amount: Number(promoForm.amount),
                reason: promoForm.reason,
                expiresInDays: Number(promoForm.expiresInDays) || 30
              });
            } catch (finalErr) {
              throw finalErr;
            }
          }
        });
      });
      setToast({ message: 'Promotion created and assigned to user', type: 'success' });
      setShowPromoModal(false);
      setSelectedUser(null);
    } catch (e) {
      const msg = e.response?.data?.error || e.message || 'Failed to create promotion';
      setToast({ message: msg, type: 'error' });
    } finally {
      setIsCreatingPromo(false);
    }
  };

  // Handle doctor deletion
  const handleDeleteDoctor = async (doctorId) => {
    try {
      // Check if doctor can be deleted
      const response = await canDeleteDoctor(doctorId);
      const { canDelete, upcomingBookings, bookings } = response.data;
      
      if (!canDelete) {
        // Show booking check dialog
        setBookingCheck({ 
          type: 'doctor', 
          id: doctorId, 
          data: { canDelete, upcomingBookings, bookings } 
        });
        setConfirmingDelete(null);
      } else {
        // Can delete directly
        setConfirmingDelete({ type: 'doctor', id: doctorId });
      }
    } catch (error) {
      console.error('Error checking doctor deletion:', error);
      setToast({
        message: 'Failed to check doctor bookings',
        type: 'error'
      });
    }
  };

  // Confirm doctor deletion
  const confirmDeleteDoctor = async (doctorId) => {
    try {
      await deleteDoctor(doctorId);
      setToast({
        message: 'Doctor deleted successfully and email notification sent',
        type: 'success'
      });
      setConfirmingDelete(null);
      fetchAllData(); // Refresh data
    } catch (error) {
      console.error('Error deleting doctor:', error);
      if (error.response?.data?.message?.includes('upcoming bookings')) {
        setToast({
          message: 'Cannot delete doctor with upcoming bookings. Please freeze the account instead.',
          type: 'error'
        });
      } else {
        setToast({
          message: 'Failed to delete doctor',
          type: 'error'
        });
      }
      setConfirmingDelete(null);
    }
  };

  // Cancel deletion
  const cancelDelete = () => {
    setConfirmingDelete(null);
  };

  // Handle freeze account
  const handleFreezeAccount = async (type, id) => {
    try {
      if (type === 'doctor') {
        await freezeDoctor(id);
        setToast({
          message: 'Doctor account frozen successfully. They cannot accept new bookings.',
          type: 'success'
        });
      } else {
        await freezeUser(id);
        setToast({
          message: 'User account frozen successfully. They cannot make new bookings.',
          type: 'success'
        });
      }
      setBookingCheck(null);
      fetchAllData(); // Refresh data
    } catch (error) {
      console.error('Error freezing account:', error);
      setToast({
        message: 'Failed to freeze account',
        type: 'error'
      });
    }
  };

  // Close booking check dialog
  const closeBookingCheck = () => {
    setBookingCheck(null);
  };

  // Handle user deletion
  const handleDeleteUser = async (userId) => {
    try {
      // Check if user can be deleted
      const response = await canDeleteUser(userId);
      const { canDelete, upcomingBookings, bookings } = response.data;
      
      if (!canDelete) {
        // Show booking check dialog
        setBookingCheck({ 
          type: 'user', 
          id: userId, 
          data: { canDelete, upcomingBookings, bookings } 
        });
        setConfirmingDelete(null);
      } else {
        // Can delete directly
        setConfirmingDelete({ type: 'user', id: userId });
      }
    } catch (error) {
      console.error('Error checking user deletion:', error);
      setToast({
        message: 'Failed to check user bookings',
        type: 'error'
      });
    }
  };

  // Confirm user deletion
  const confirmDeleteUser = async (userId) => {
    try {
      await deleteUser(userId);
      setToast({
        message: 'User deleted successfully and email notification sent',
        type: 'success'
      });
      setConfirmingDelete(null);
      fetchAllData(); // Refresh data
    } catch (error) {
      console.error('Error deleting user:', error);
      if (error.response?.data?.message?.includes('upcoming bookings')) {
        setToast({
          message: 'Cannot delete user with upcoming bookings. Please freeze the account instead.',
          type: 'error'
        });
      } else {
        setToast({
          message: 'Failed to delete user',
          type: 'error'
        });
      }
      setConfirmingDelete(null);
    }
  };

  // Handle doctor status toggle
  const handleToggleDoctorStatus = async (doctorId) => {
    try {
      await toggleDoctorStatus(doctorId);
      setToast({
        message: 'Doctor status updated successfully',
        type: 'success'
      });
      fetchAllData(); // Refresh data
    } catch (error) {
      console.error('Error toggling doctor status:', error);
      setToast({
        message: 'Failed to update doctor status',
        type: 'error'
      });
    }
  };

  // Supervisor management functions
  const fetchSupervisors = async () => {
    try {
      const response = await api.get('/auth/supervisors');
      setSupervisors(response.data.supervisors);
    } catch (error) {
      console.error('Error fetching supervisors:', error);
      setToast({
        message: 'Failed to fetch supervisors',
        type: 'error'
      });
    }
  };

  const createSupervisor = async () => {
    try {
      console.log('🔍 Creating supervisor with data:', createSupervisorForm);
      setIsCreatingSupervisor(true);
      const response = await api.post('/auth/supervisor/create', createSupervisorForm);
      console.log('✅ Supervisor created successfully:', response.data);
      
      setToast({
        message: response.data.message || 'Supervisor created successfully',
        type: 'success'
      });
      
      setShowCreateSupervisorModal(false);
      setCreateSupervisorForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        assignedDoctors: []
      });
      
      fetchSupervisors(); // Refresh supervisors list
    } catch (error) {
      console.error('❌ Error creating supervisor:', error);
      console.error('❌ Error response:', error.response?.data);
      setToast({
        message: error.response?.data?.error || 'Failed to create supervisor',
        type: 'error'
      });
    } finally {
      setIsCreatingSupervisor(false);
    }
  };

  const openEditSupervisorDoctorsModal = (supervisor) => {
    console.log('🔍 Opening edit supervisor doctors modal:', {
      supervisor: supervisor.name,
      currentAssignedDoctors: supervisor.assignedDoctors,
      availableDoctors: doctors.length
    });
    
    setSelectedSupervisor(supervisor);
    setEditSupervisorDoctorsForm({
      assignedDoctors: supervisor.assignedDoctors || []
    });
    setShowEditSupervisorDoctorsModal(true);
  };

  const updateSupervisorDoctors = async () => {
    try {
      console.log('🔍 Updating supervisor doctors:', {
        supervisorId: selectedSupervisor._id,
        assignedDoctors: editSupervisorDoctorsForm.assignedDoctors
      });
      
      await api.put(`/auth/supervisor/${selectedSupervisor._id}/doctors`, { 
        assignedDoctors: editSupervisorDoctorsForm.assignedDoctors 
      });
      
      console.log('✅ Supervisor doctors updated successfully');
      setToast({
        message: 'Supervisor doctors updated successfully',
        type: 'success'
      });
      setShowEditSupervisorDoctorsModal(false);
      fetchSupervisors(); // Refresh supervisors list
    } catch (error) {
      console.error('❌ Error updating supervisor doctors:', error);
      console.error('❌ Error response:', error.response?.data);
      setToast({
        message: error.response?.data?.error || 'Failed to update supervisor doctors',
        type: 'error'
      });
    }
  };

  const toggleSupervisorStatus = async (supervisorId, action) => {
    try {
      await api.put(`/auth/supervisor/${supervisorId}/status`, { action });
      setToast({
        message: `Supervisor ${action}d successfully`,
        type: 'success'
      });
      fetchSupervisors(); // Refresh supervisors list
    } catch (error) {
      console.error('Error toggling supervisor status:', error);
      setToast({
        message: `Failed to ${action} supervisor`,
        type: 'error'
      });
    }
  };

  const deleteSupervisor = async (supervisorId) => {
    try {
      await api.delete(`/auth/supervisor/${supervisorId}`);
      setToast({
        message: 'Supervisor deleted successfully',
        type: 'success'
      });
      fetchSupervisors(); // Refresh supervisors list
    } catch (error) {
      console.error('Error deleting supervisor:', error);
      setToast({
        message: 'Failed to delete supervisor',
        type: 'error'
      });
    }
  };

  const tabs = [
    { id: 'overview', name: 'Overview', icon: BarChart3 },
    { id: 'doctors', name: 'Doctors', icon: Stethoscope },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'bookings', name: 'Bookings', icon: Calendar },
    // Wallet tab removed
    { id: 'promotions', name: 'Promotions', icon: DollarSign },
    { id: 'reviews', name: 'Reviews', icon: MessageSquare },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'supervisors', name: 'Supervisors', icon: Shield },
    { id: 'settings', name: 'Settings', icon: Settings }
  ];

  const renderOverview = () => (
    <div className="space-y-6">
      {loadingData ? (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      ) : (
        <>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Users</p>
              <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
            </div>
            <Users className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Active Doctors</p>
              <p className="text-3xl font-bold">{stats.activeDoctors}</p>
            </div>
            <Stethoscope className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Bookings</p>
              <p className="text-3xl font-bold">{stats.totalBookings.toLocaleString()}</p>
            </div>
            <Calendar className="w-8 h-8 opacity-80" />
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-6 rounded-2xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-3xl font-bold">EGP {stats.totalRevenue.toLocaleString()}</p>
            </div>
            <DollarSign className="w-8 h-8 opacity-80" />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-800">Recent Activity</h3>
          <button 
            onClick={fetchAllData}
            disabled={loadingData}
            className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
        <div className="space-y-4">
              {bookings.length > 0 ? (
                bookings.slice(0, 3).map((booking) => (
                  <div key={booking._id} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex-1">
                      <p className="font-medium text-gray-800">Booking {booking.status}</p>
                      <p className="text-sm text-gray-500">
                        {booking.patientName} booked with Dr. {booking.doctorName}
                      </p>
            </div>
                    <span className="text-xs text-gray-400">
                      {new Date(booking.createdAt).toLocaleDateString()}
                    </span>
          </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                  <p>No recent activity</p>
            </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );

  const renderDoctors = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h3 className="text-xl font-bold text-gray-800">Doctor Management</h3>
          <p className="text-gray-600">Manage all registered doctors</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={fetchAllData}
            disabled={loadingData}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-3 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button 
            onClick={() => setShowAddDoctorModal(true)}
            className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 shadow-lg flex items-center space-x-2"
          >
          <Plus className="w-5 h-5" />
          <span>Add Doctor</span>
        </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search doctors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Loading State */}
      {loadingData ? (
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading doctors...</p>
          </div>
        </div>
      ) : (
        /* Doctors Table */
      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100/70">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">Doctor</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Specialty</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
                {(() => {
                  const q = (searchTerm || '').trim().toLowerCase();
                  let filtered = doctors;
                  if (filterStatus !== 'all') {
                    const wantActive = filterStatus === 'active';
                    filtered = filtered.filter(d => !!d.isAvailable === wantActive);
                  }
                  if (q) {
                    filtered = filtered.filter(d => {
                      const vals = [d.name, d.email, d.phone, d.publicId, d._id?.toString(), d.specialty, d.serviceArea];
                      return vals.some(v => (v || '').toString().toLowerCase().includes(q));
                    });
                  }
                  if (!filtered.length) {
                    return (
                      <tr>
                        <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No doctors match "{searchTerm}"</td>
                      </tr>
                    );
                  }
                  return filtered.map((doctor) => (
                    <tr key={doctor._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#135052] to-[#6fa5a0] text-white flex items-center justify-center text-xs font-semibold">
                        {(doctor.name || doctor.email || 'D').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                        <div className="text-sm text-gray-500">{doctor.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{doctor.specialty}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          doctor.isAvailable 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                          {doctor.isAvailable ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => setDoctorInfo(doctor)}
                        className="p-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        title="Doctor info"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          setDoctorToEdit(doctor);
                          setEditDoctorForm({ price: doctor.price ?? 1500 });
                          setShowEditDoctorModal(true);
                        }}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title={t('editDoctor')}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button 
                            onClick={() => handleToggleDoctorStatus(doctor._id)}
                            className={`p-2 rounded-lg transition-colors ${
                              doctor.isAvailable 
                                ? 'text-orange-600 hover:bg-orange-50' 
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={doctor.isAvailable ? 'Deactivate' : 'Activate'}
                          >
                            {doctor.isAvailable ? '⏸️' : '▶️'}
                      </button>
                          {confirmingDelete?.type === 'doctor' && confirmingDelete?.id === doctor._id ? (
                            <div className="flex items-center space-x-1">
                              <button 
                                onClick={() => confirmDeleteDoctor(doctor._id)}
                                className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                              >
                                Confirm
                      </button>
                              <button 
                                onClick={cancelDelete}
                                className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleDeleteDoctor(doctor._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title={t('deleteDoctor')}
                            >
                        <Trash2 className="w-4 h-4" />
                      </button>
                          )}
                    </div>
                  </td>
                </tr>
                  ));
                })()}
            </tbody>
          </table>
        </div>
      </div>
      )}
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h3 className="text-xl font-bold text-gray-800">User Management</h3>
          <p className="text-gray-600">Manage all registered users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search users..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100/70">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-2/5">User</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Join Date</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(() => {
                const q = (searchTerm || '').trim().toLowerCase();
                const filtered = q
                  ? users.filter(u => {
                      const vals = [u.name, u.email, u.phone, u.publicId, u._id?.toString()];
                      return vals.some(v => (v || '').toString().toLowerCase().includes(q));
                    })
                  : users;
                if (!filtered.length) {
                  return (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-gray-500">No users match "{searchTerm}"</td>
                    </tr>
                  );
                }
                return filtered.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50/70 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#135052] to-[#6fa5a0] text-white flex items-center justify-center text-xs font-semibold">
                        {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">{user.phone || '—'}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => setUserInfo(user)}
                        className="p-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
                        title="User info"
                      >
                        <Info className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openPromoModal(user)}
                        className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title={t('addPromotion')}
                      >
                        🎁
                      </button>
                        {user.role !== 'admin' && (
                          confirmingDelete?.type === 'user' && confirmingDelete?.id === user._id ? (
                            <div className="flex items-center space-x-1">
                              <button 
                                onClick={() => confirmDeleteUser(user._id)}
                                className="px-2 py-1 text-xs bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
                              >
                                Confirm
                              </button>
                              <button 
                                onClick={cancelDelete}
                                className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleDeleteUser(user._id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title={t('deleteUser')}
                            >
                        <Trash2 className="w-4 h-4" />
                      </button>
                          )
                        )}
                    </div>
                  </td>
                </tr>
                ));
              })()}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderBookings = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Bookings Management</h2>
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => { console.log('🟢 Create Booking button clicked'); setShowCreateBookingModal(true); setToast({ message: 'Opening create booking…', type: 'success' }); }}
            className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 shadow-lg flex items-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Booking</span>
          </button>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100/70">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Response Time</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Prescription</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {bookings.length > 0 ? (
                bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{booking.patientName}</div>
                        <div className="text-xs text-gray-500 font-mono">ID: {booking.patientPublicId || booking.patientId || '—'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{booking.doctorName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{booking.serviceType}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{new Date(booking.preferredDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: '2-digit' })}</div>
                      <div className="text-sm text-gray-500">{(() => { const parts = String(booking.preferredTime || '').split(':'); const h = parseInt(parts[0] || '0', 10); const m = parts[1] || '00'; const period = h >= 12 ? 'PM' : 'AM'; const hr12 = ((h + 11) % 12) + 1; return `${hr12}:${m} ${period}`; })()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {typeof booking.responseTimeSeconds === 'number' ? `${Math.floor(booking.responseTimeSeconds/60)}m ${booking.responseTimeSeconds%60}s` : '—'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {booking.hasPrescription ? (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Available</span>
                      ) : (
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">Missing</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                        booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        booking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      EGP {booking.amount || 0}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderWallets = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Wallet Management</h2>
        <button
          onClick={fetchAllData}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Wallets Table */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Balance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Transaction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    {/* Wallet cells removed */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button
                        onClick={() => openWalletModal(user)}
                        className="text-blue-600 hover:text-blue-900 text-sm font-medium"
                      >
                        Edit Wallet
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-4 text-center text-gray-500">
                    No users found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderReviews = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Reviews</h3>
          <p className="text-sm text-gray-500">Latest feedback from patients about their visits</p>
        </div>
        <button 
          onClick={fetchAllData}
          className="bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-xl hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-sm flex items-center space-x-2"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="p-6">
          {reviews && reviews.length ? (
            <div className="divide-y divide-gray-100">
              {reviews.slice(0, 50).map((rv, idx) => (
                <div key={rv._id || idx} className="py-4 flex items-start gap-4">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#135052] to-[#6fa5a0] text-white flex items-center justify-center text-xs font-semibold flex-shrink-0">
                    {(rv.user?.name || rv.userName || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="truncate text-sm font-medium text-gray-900">
                        {(rv.user?.name || rv.userName || 'Unknown User')} • <span className="text-gray-500">Dr. {rv.doctor?.name || rv.doctorName || 'Unknown Doctor'}</span>
                      </div>
                      <div className="text-xs text-gray-400 flex-shrink-0">{rv.createdAt ? new Date(rv.createdAt).toLocaleDateString() : ''}</div>
                    </div>
                    <div className="mt-1 text-sm text-gray-700 whitespace-pre-line break-words">{rv.comment || rv.text || ''}</div>
                    {typeof rv.rating === 'number' && (
                      <div className="mt-1 text-amber-500">
                        {'★★★★★'.slice(0, Math.max(0, Math.min(5, Math.round(rv.rating))))}
                        <span className="text-gray-400">{'★★★★★'.slice(Math.max(0, Math.min(5, Math.round(rv.rating))))}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h4 className="text-lg font-medium text-gray-900 mb-2">No reviews found</h4>
              <p className="text-gray-500">Once patients start leaving feedback, you'll see it here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderSupervisors = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{t('supervisorManagement')}</h3>
          <p className="text-sm text-gray-500">{t('manageSupervisorAccounts')}</p>
        </div>
        <button 
          onClick={() => setShowCreateSupervisorModal(true)}
          className="bg-[#135052] text-white px-4 py-2 rounded-lg hover:bg-[#0f3d42] transition-colors flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>{t('createSupervisor')}</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex space-x-4 space-x-reverse">
        <div className="flex-1">
          <input
            type="text"
            placeholder={t('searchSupervisors')}
            value={supervisorSearchTerm}
            onChange={(e) => setSupervisorSearchTerm(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#135052] focus:border-[#135052]"
          />
        </div>
        <select
          value={supervisorFilterStatus}
          onChange={(e) => setSupervisorFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-[#135052] focus:border-[#135052]"
        >
          <option value="all">{t('all')}</option>
          <option value="active">{t('active')}</option>
          <option value="frozen">{t('frozen')}</option>
          <option value="inactive">{t('inactive')}</option>
        </select>
      </div>

      {/* Supervisors Table */}
      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('supervisorName')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('supervisorEmail')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('assignedDoctors')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('supervisorStatus')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {supervisors
                .filter(supervisor => {
                  const matchesSearch = supervisor.name.toLowerCase().includes(supervisorSearchTerm.toLowerCase()) ||
                    supervisor.email.toLowerCase().includes(supervisorSearchTerm.toLowerCase());
                  const matchesFilter = supervisorFilterStatus === 'all' || 
                    (supervisorFilterStatus === 'active' && supervisor.isActive && !supervisor.isFrozen) ||
                    (supervisorFilterStatus === 'frozen' && supervisor.isFrozen) ||
                    (supervisorFilterStatus === 'inactive' && !supervisor.isActive);
                  return matchesSearch && matchesFilter;
                })
                .map((supervisor) => (
                <tr key={supervisor._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{supervisor.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{supervisor.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {supervisor.assignedDoctors?.length || 0} {t('doctors')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      supervisor.isFrozen ? 'bg-red-100 text-red-800' :
                      supervisor.isActive ? 'bg-green-100 text-green-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {supervisor.isFrozen ? t('frozen') :
                       supervisor.isActive ? t('active') :
                       t('inactive')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <button
                        onClick={() => openEditSupervisorDoctorsModal(supervisor)}
                        className="text-[#135052] hover:text-[#0f3d42] px-2 py-1 rounded hover:bg-gray-100"
                      >
                        {t('editDoctors')}
                      </button>
                      <button
                        onClick={() => toggleSupervisorStatus(supervisor._id, supervisor.isFrozen ? 'unfreeze' : 'freeze')}
                        className={`${supervisor.isFrozen ? 'text-green-600 hover:text-green-800' : 'text-red-600 hover:text-red-800'} px-2 py-1 rounded hover:bg-gray-100`}
                      >
                        {supervisor.isFrozen ? t('unfreezeSupervisor') : t('freezeSupervisor')}
                      </button>
                      <button
                        onClick={() => deleteSupervisor(supervisor._id)}
                        className="text-red-600 hover:text-red-800 px-2 py-1 rounded hover:bg-gray-100"
                      >
                        {t('deleteSupervisor')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-bold text-gray-800">System Settings</h3>
        <p className="text-gray-600">Configure system-wide settings and preferences</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">General Settings</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Site Name</label>
              <input
                type="text"
                defaultValue={t('websiteName')}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
              <input
                type="email"
                defaultValue="admin@doconway.com"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Emergency Number</label>
              <input
                type="text"
                defaultValue="+20 123 456 789"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Security Settings</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Two-Factor Authentication</p>
                <p className="text-xs text-gray-500">Require 2FA for admin accounts</p>
              </div>
              <button className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg text-sm">
                Enable
              </button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">Session Timeout</p>
                <p className="text-xs text-gray-500">Auto-logout after inactivity</p>
              </div>
              <select className="px-3 py-2 border border-gray-300 rounded-lg text-sm">
                <option>30 minutes</option>
                <option>1 hour</option>
                <option>2 hours</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPromotions = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Promotions</h2>
          <p className="text-sm text-gray-500">Create and assign special offers to your users</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl ring-1 ring-gray-100 overflow-hidden">
        {/* Decorative top bar */}
        <div className="h-1 w-full bg-gradient-to-r from-[#135052] via-[#3f7f7a] to-[#ACC7C1]" />
        <div className="p-6">
          {/* Promotions search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search users by ID, name, email, or phone..."
              value={promoSearchTerm}
              onChange={(e) => setPromoSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#135052] focus:border-transparent bg-gray-50 hover:bg-white transition-colors"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100/70">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
              {(() => {
                const q = (promoSearchTerm || '').trim().toLowerCase();
                const filtered = q
                  ? users.filter(u => {
                      const vals = [u.name, u.email, u.phone, u.publicId, u._id?.toString()];
                      return vals.some(v => (v || '').toString().toLowerCase().includes(q));
                    })
                  : users;
                if (!filtered.length) {
                  return (
                    <tr>
                      <td colSpan="3" className="px-6 py-8 text-center text-gray-500">No users match "{promoSearchTerm}"</td>
                    </tr>
                  );
                }
                return filtered.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#135052] to-[#6fa5a0] text-white flex items-center justify-center text-xs font-semibold">
                          {(u.name || u.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">{u.name || 'Unnamed User'}</div>
                          <div className="text-xs text-gray-500">{u.publicId || u._id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">{u.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <button
                        onClick={() => openPromoModal(u)}
                        className="px-3 py-1.5 rounded-lg text-[#135052] border border-[#135052]/30 hover:bg-[#135052]/5 transition-colors text-sm"
                        title="Add Promotion"
                      >
                        +
                      </button>
                    </td>
                  </tr>
                ));
              })()}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return renderOverview();
      case 'doctors':
        return renderDoctors();
      case 'users':
        return renderUsers();
      case 'bookings':
        return renderBookings();
      // Wallet removed
      case 'promotions':
        return renderPromotions();
      case 'reviews':
        return renderReviews();
      case 'notifications':
        return <AdminNotifications />;
      case 'supervisors':
        return renderSupervisors();
      case 'settings':
        return renderSettings();
      default:
        return renderOverview();
    }
  };

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Shield className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access the admin dashboard.</p>
          <div className="mt-6 space-y-4">
            <p className="text-sm text-gray-500">Current user: {user ? `${user.name} (${user.role})` : 'Not logged in'}</p>
            <button 
              onClick={() => {
                
              }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              Debug User Info
            </button>
            <button 
              onClick={() => {
                // Test API call directly
                fetch('http://localhost:5000/api/doctors/admin/all', {
                  headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`,
                    'Content-Type': 'application/json'
                  }
                })
                .then(res => res.json())
                .then(data => {})
                .catch(err => console.error('Direct API test error:', err));
              }}
              className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 ml-2"
            >
              Test API Directly
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 ml-2"
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center space-x-3 text-sm text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <span>Welcome, {user.name}</span>
                  <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-[#135052] to-[#ACC7C1] rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">{user.name?.charAt(0)}</span>
              </div>
                    <ChevronDown className="w-4 h-4" />
            </div>
                </button>
                
                {/* Dropdown Menu */}
                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
                    <div className="py-1">
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-lg mb-8">
          <div className="flex overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span>{tab.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {renderContent()}
      </div>

      {/* Add Doctor Modal */}
      <AddDoctorModal
        isOpen={showAddDoctorModal}
        onClose={() => setShowAddDoctorModal(false)}
        onSuccess={() => {
          setToast({
            message: 'Doctor account created successfully!',
            type: 'success'
          });
          fetchAllData(); // Refresh data after adding doctor
        }}
        onError={(errorMessage) => {
          setToast({
            message: errorMessage,
            type: 'error'
          });
        }}
      />

      {/* Create Supervisor Modal */}
      {showCreateSupervisorModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('createSupervisor')}</h3>
              <button
                onClick={() => setShowCreateSupervisorModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); createSupervisor(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('supervisorName')}
                </label>
                <input
                  type="text"
                  required
                  value={createSupervisorForm.name}
                  onChange={(e) => setCreateSupervisorForm({...createSupervisorForm, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#135052] focus:border-[#135052]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('supervisorEmail')}
                </label>
                <input
                  type="email"
                  required
                  value={createSupervisorForm.email}
                  onChange={(e) => setCreateSupervisorForm({...createSupervisorForm, email: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#135052] focus:border-[#135052]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('supervisorPhone')}
                </label>
                <input
                  type="tel"
                  required
                  value={createSupervisorForm.phone}
                  onChange={(e) => setCreateSupervisorForm({...createSupervisorForm, phone: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#135052] focus:border-[#135052]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('supervisorPassword')}
                </label>
                <input
                  type="password"
                  required
                  value={createSupervisorForm.password}
                  onChange={(e) => setCreateSupervisorForm({...createSupervisorForm, password: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#135052] focus:border-[#135052]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('assignDoctors')}
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-md p-2">
                  {doctors.map(doctor => (
                    <label key={doctor._id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                      <input
                        type="checkbox"
                        checked={createSupervisorForm.assignedDoctors.includes(doctor._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setCreateSupervisorForm({
                              ...createSupervisorForm,
                              assignedDoctors: [...createSupervisorForm.assignedDoctors, doctor._id]
                            });
                          } else {
                            setCreateSupervisorForm({
                              ...createSupervisorForm,
                              assignedDoctors: createSupervisorForm.assignedDoctors.filter(id => id !== doctor._id)
                            });
                          }
                        }}
                        className="rounded border-gray-300 text-[#135052] focus:ring-[#135052]"
                      />
                      <span className="text-sm">
                        {doctor.name} - {doctor.specialty}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t('selectDoctors')} - {createSupervisorForm.assignedDoctors.length} selected
                </p>
              </div>

              <div className="flex justify-end space-x-3 space-x-reverse">
                <button
                  type="button"
                  onClick={() => setShowCreateSupervisorModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={isCreatingSupervisor}
                  className="px-4 py-2 bg-[#135052] text-white rounded-md hover:bg-[#0f3d42] disabled:opacity-50"
                >
                  {isCreatingSupervisor ? t('creating') : t('createSupervisor')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Supervisor Doctors Modal */}
      {showEditSupervisorDoctorsModal && selectedSupervisor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">{t('editDoctors')}</h3>
              <button
                onClick={() => setShowEditSupervisorDoctorsModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="mb-4">
              <p className="text-sm text-gray-600">
                {t('assignDoctors')}: <span className="font-medium">{selectedSupervisor.name}</span>
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {t('assignDoctors')}
                </label>
                <div className="space-y-2 max-h-48 overflow-y-auto border border-gray-300 rounded-md p-2">
                  {doctors.map(doctor => (
                    <label key={doctor._id} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                      <input
                        type="checkbox"
                        checked={editSupervisorDoctorsForm.assignedDoctors.includes(doctor._id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setEditSupervisorDoctorsForm({
                              ...editSupervisorDoctorsForm,
                              assignedDoctors: [...editSupervisorDoctorsForm.assignedDoctors, doctor._id]
                            });
                          } else {
                            setEditSupervisorDoctorsForm({
                              ...editSupervisorDoctorsForm,
                              assignedDoctors: editSupervisorDoctorsForm.assignedDoctors.filter(id => id !== doctor._id)
                            });
                          }
                        }}
                        className="rounded border-gray-300 text-[#135052] focus:ring-[#135052]"
                      />
                      <span className="text-sm">
                        {doctor.name} - {doctor.specialty}
                      </span>
                    </label>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {t('selectDoctors')} - {editSupervisorDoctorsForm.assignedDoctors.length} selected
                </p>
              </div>

              <div className="flex justify-end space-x-3 space-x-reverse">
                <button
                  type="button"
                  onClick={() => setShowEditSupervisorDoctorsModal(false)}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={updateSupervisorDoctors}
                  className="px-4 py-2 bg-[#135052] text-white rounded-md hover:bg-[#0f3d42]"
                >
                  {t('updateDoctors')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Wallet modal removed */}

      {/* Edit Doctor Modal */}
      {showEditDoctorModal && doctorToEdit && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Edit Doctor</h2>
                <p className="text-sm text-gray-500">{doctorToEdit.name}</p>
              </div>
              <button onClick={() => setShowEditDoctorModal(false)} className="p-2 text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price (EGP)</label>
                <input
                  type="number"
                  value={editDoctorForm.price}
                  min="0"
                  onChange={(e) => setEditDoctorForm({ ...editDoctorForm, price: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="1500"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  onClick={() => setShowEditDoctorModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    try {
                      const payload = { price: Number(editDoctorForm.price) };
                      console.log('🔍 Updating doctor:', doctorToEdit._id, 'with payload:', payload);
                      console.log('🔍 API token:', localStorage.getItem('token'));
                      // Call open helper endpoint (same style as promotions)
                      const response = await api.put(`/admin/doctors/${doctorToEdit._id}/price`, { price: Number(editDoctorForm.price) });
                      console.log('✅ Doctor update response:', response);
                      setToast({ message: 'Doctor updated successfully', type: 'success' });
                      setShowEditDoctorModal(false);
                      setDoctorToEdit(null);
                      fetchAllData();
                    } catch (e) {
                      console.error('❌ Failed to update doctor:', e);
                      console.error('❌ Error response:', e.response?.data);
                      console.error('❌ Error status:', e.response?.status);
                      setToast({ message: `Failed to update doctor: ${e.response?.data?.message || e.message}`, type: 'error' });
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad]"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Doctor Info Modal */}
      {doctorInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Doctor Info</h2>
                <p className="text-sm text-gray-500">{doctorInfo.name} • {doctorInfo.specialty}</p>
              </div>
              <button onClick={() => setDoctorInfo(null)} className="p-2 text-gray-400 hover:text-gray-600" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status</span>
                <span className="text-gray-900 font-medium">{doctorInfo.isAvailable ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Price</span>
                <span className="text-gray-900 font-medium">{typeof doctorInfo.price === 'number' ? `EGP ${doctorInfo.price}` : '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phone</span>
                <span className="text-gray-900 font-medium">{doctorInfo.phone || '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Join Date</span>
                <span className="text-gray-900 font-medium">{doctorInfo.createdAt ? new Date(doctorInfo.createdAt).toLocaleDateString() : '—'}</span>
              </div>
              <div className="pt-2 text-sm text-gray-600">
                <p><span className="text-gray-500">Email:</span> {doctorInfo.email}</p>
                <p><span className="text-gray-500">Public ID:</span> {doctorInfo.publicId || '—'}</p>
                <p><span className="text-gray-500">License:</span> {doctorInfo.licenseNumber || '—'}</p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button onClick={() => setDoctorInfo(null)} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl">Close</button>
            </div>
          </div>
        </div>
      )}

      {showPromoModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Create Promotion</h2>
                <p className="text-sm text-gray-500">{selectedUser.name} ({selectedUser.email})</p>
              </div>
              <button onClick={() => { setShowPromoModal(false); setSelectedUser(null); }} className="p-2 text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amount (EGP)</label>
                <input
                  type="number"
                  value={promoForm.amount}
                  onChange={(e) => setPromoForm({ ...promoForm, amount: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 200"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
                <input
                  type="text"
                  value={promoForm.reason}
                  onChange={(e) => setPromoForm({ ...promoForm, reason: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Compensation, Loyalty, etc."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expires In (days)</label>
                <input
                  type="number"
                  value={promoForm.expiresInDays}
                  onChange={(e) => setPromoForm({ ...promoForm, expiresInDays: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  min="1"
                />
              </div>
              <div className="flex space-x-3 pt-2">
                <button
                  onClick={() => { setShowPromoModal(false); setSelectedUser(null); }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={createPromotion}
                  disabled={isCreatingPromo}
                  className="flex-1 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] disabled:opacity-50"
                >
                  {isCreatingPromo ? 'Creating...' : 'Create Promotion'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Info Modal */}
      {userInfo && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-xl font-bold text-gray-900">User Info</h2>
                <p className="text-sm text-gray-500">{userInfo.name}</p>
              </div>
              <button onClick={() => setUserInfo(null)} className="p-2 text-gray-400 hover:text-gray-600" aria-label="Close">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Email</span>
                <span className="text-gray-900 font-medium">{userInfo.email}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Phone</span>
                <span className="text-gray-900 font-medium">{userInfo.phone || '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Role</span>
                <span className="text-gray-900 font-medium">{userInfo.role}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Join Date</span>
                <span className="text-gray-900 font-medium">{userInfo.createdAt ? new Date(userInfo.createdAt).toLocaleDateString() : '—'}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Public ID</span>
                <span className="text-gray-900 font-medium">{userInfo.publicId || '—'}</span>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end">
              <button onClick={() => setUserInfo(null)} className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Check Dialog */}
      {bookingCheck && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Cannot Delete {bookingCheck.type === 'doctor' ? 'Doctor' : 'User'}
              </h3>
              <button
                onClick={closeBookingCheck}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="mb-4">
              <p className="text-gray-600 mb-3">
                This {bookingCheck.type === 'doctor' ? 'doctor' : 'user'} has <strong>{bookingCheck.data.upcomingBookings} upcoming booking(s)</strong> and cannot be deleted.
              </p>
              
              {bookingCheck.data.bookings && bookingCheck.data.bookings.length > 0 && (
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Upcoming Bookings:</p>
                  <div className="space-y-1">
                    {bookingCheck.data.bookings.slice(0, 3).map((booking, index) => (
                      <div key={index} className="text-sm text-gray-600">
                        • {booking.date ? new Date(booking.date).toLocaleDateString() : 'Unknown date'} - {booking.status}
                      </div>
                    ))}
                    {bookingCheck.data.bookings.length > 3 && (
                      <div className="text-sm text-gray-500">
                        ... and {bookingCheck.data.bookings.length - 3} more
                      </div>
                    )}

  
                  </div>
                </div>
              )}
              
              <p className="text-gray-600">
                You can <strong>freeze the account</strong> instead, which will prevent new bookings while allowing existing appointments to be completed.
              </p>
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => handleFreezeAccount(bookingCheck.type, bookingCheck.id)}
                className="flex-1 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Freeze Account
              </button>
              <button
                onClick={closeBookingCheck}
                className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Booking Modal (Portal) */}
      {showCreateBookingModal && createPortal(
        (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowCreateBookingModal(false)}
            onKeyDown={(e) => { if (e.key === 'Escape') setShowCreateBookingModal(false); }}
          >
            <div
              className="bg-white rounded-2xl shadow-xl max-w-3xl w-full relative max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-6 border-b border-gray-200 flex-shrink-0">
                <h2 className="text-xl font-bold text-gray-900">Create Booking</h2>
                <button onClick={() => setShowCreateBookingModal(false)} className="p-2 text-gray-400 hover:text-gray-600" aria-label="Close">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">User ID</label>
                  <input
                    type="text"
                    value={createBookingForm.userId}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, userId: e.target.value.trim() })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter user's ID (publicId or database _id)"
                  />
                  <p className="text-xs text-gray-500 mt-1">Accepts public ID (e.g., USR-XXXXXX) or database ID.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Doctor</label>
                  <select
                    value={createBookingForm.doctorId}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, doctorId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select doctor...</option>
                    {doctors.map(d => (
                      <option key={d._id} value={d._id}>{d.name} - {d.specialty}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                  <input
                    type="text"
                    value={createBookingForm.service}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, service: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., General Consultation"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={createBookingForm.date}
                      onChange={(e) => setCreateBookingForm({ ...createBookingForm, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                    <input
                      type="time"
                      value={createBookingForm.time}
                      onChange={(e) => setCreateBookingForm({ ...createBookingForm, time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location (address)</label>
                  <input
                    type="text"
                    value={createBookingForm.locationAddress}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, locationAddress: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 123 Street, Cairo"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient Name</label>
                  <input
                    type="text"
                    value={createBookingForm.patientName}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, patientName: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient Phone</label>
                  <input
                    type="tel"
                    value={createBookingForm.patientPhone}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, patientPhone: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient Age</label>
                  <input
                    type="number"
                    value={createBookingForm.patientAge}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, patientAge: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient Gender</label>
                  <select
                    value={createBookingForm.patientGender}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, patientGender: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chief Complaint</label>
                  <input
                    type="text"
                    value={createBookingForm.chiefComplaint}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, chiefComplaint: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Symptoms</label>
                  <textarea
                    value={createBookingForm.symptoms}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, symptoms: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={3}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
                  <textarea
                    value={createBookingForm.notes}
                    onChange={(e) => setCreateBookingForm({ ...createBookingForm, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows={2}
                  />
                </div>
              </div>
              <div className="p-6 border-t border-gray-200 flex justify-end space-x-3 flex-shrink-0">
                <button
                  onClick={() => setShowCreateBookingModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  disabled={isCreatingBooking}
                  onClick={async () => {
                    try {
                      setIsCreatingBooking(true);
                      const missing = [];
                      const reqFields = ['userId','doctorId','service','date','time','patientName','patientPhone','patientAge','patientGender','chiefComplaint','symptoms'];
                      reqFields.forEach(f => { if (!createBookingForm[f]) missing.push(f); });
                      if (missing.length) {
                        setToast({ message: `Please fill required fields: ${missing.join(', ')}`, type: 'error' });
                        setIsCreatingBooking(false);
                        return;
                      }
                      // Resolve entered ID to a valid database _id if a publicId was provided
                      const hex24 = /^[a-f\d]{24}$/i;
                      let resolvedUserId = createBookingForm.userId;
                      if (!hex24.test(resolvedUserId)) {
                        const found = users.find(u => u.publicId === resolvedUserId || u.email === resolvedUserId || u.name === resolvedUserId);
                        if (found) {
                          resolvedUserId = found._id;
                        }
                      }
                      if (!hex24.test(resolvedUserId)) {
                        setToast({ message: 'User not found. Enter a valid User ID.', type: 'error' });
                        setIsCreatingBooking(false);
                        return;
                      }
                      const payload = {
                        userId: resolvedUserId,
                        doctorId: createBookingForm.doctorId,
                        service: createBookingForm.service,
                        date: createBookingForm.date,
                        time: createBookingForm.time,
                        location: createBookingForm.locationAddress ? { address: createBookingForm.locationAddress } : undefined,
                        notes: createBookingForm.notes,
                        patientDetails: {
                          patientName: createBookingForm.patientName,
                          patientAge: createBookingForm.patientAge,
                          patientGender: createBookingForm.patientGender,
                          patientPhone: createBookingForm.patientPhone,
                          chiefComplaint: createBookingForm.chiefComplaint,
                          symptoms: createBookingForm.symptoms
                        }
                      };
                      await createBooking(payload);
                      setToast({ message: 'Booking created successfully', type: 'success' });
                      setShowCreateBookingModal(false);
                      setCreateBookingForm({
                        userId: '', doctorId: '', service: 'General Consultation', date: '', time: '', locationAddress: '', notes: '',
                        patientName: '', patientPhone: '', patientAge: '', patientGender: 'male', chiefComplaint: '', symptoms: ''
                      });
                      fetchAllData();
                    } catch (e) {
                      setToast({ message: e.response?.data?.error || e.message || 'Failed to create booking', type: 'error' });
                    } finally {
                      setIsCreatingBooking(false);
                    }
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white rounded-xl hover:from-[#0f3d42] hover:to-[#9bb3ad] disabled:opacity-50"
                >
                  {isCreatingBooking ? 'Creating...' : 'Create Booking'}
                </button>
              </div>
            </div>
          </div>
        ),
        document.body
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Logout Confirmation Modal */}
      <ConfirmationModal
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={confirmLogout}
        title={t('confirmLogout')}
        message={t('confirmLogout')}
        confirmText={t('logout')}
        cancelText={t('cancel')}
        type="warning"
      />
    </div>
  );
};

export default AdminDashboard;
