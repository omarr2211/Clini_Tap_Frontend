import React, { useState, useEffect, useRef } from 'react';
import { saveDraft, getDraft } from '../api/users';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapPin, Star, Clock, Phone, Calendar, Navigation, Share2, ArrowLeft, Award, Stethoscope, RefreshCw, Package, CheckCircle, X } from 'lucide-react';
import MapLocationPicker from '../components/MapLocationPicker';
import { getAllDoctors } from '../api/doctor';
import { useNotification } from '../contexts/NotificationContext';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import {
  requestUserLocation,
  GeolocationRequestStatus,
  watchUserLocation,
  clearLocationWatch,
} from '../utils/geolocation';

const DoctorSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess, showError, showInfo, showWarning } = useNotification();
  const { t } = useTranslation();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [locationPermission, setLocationPermission] = useState(null);
  const [manualAddress, setManualAddress] = useState('');
  const [selectedService] = useState(location.state?.selectedService || null);
  const [showManualInput, setShowManualInput] = useState(false);
  const [manualLocationInput, setManualLocationInput] = useState('');
  const [showMapPicker, setShowMapPicker] = useState(false);
  const locationWatchRef = useRef(null);
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const selectedDoctorWidgetRef = useRef(null);

  // Load saved progress (booking draft)
  useEffect(() => {
    (async () => {
      try {
        const res = await getDraft('bookingDraft');
        const draft = res.data?.data;
        if (draft?.page === 'doctor-selection') {
          if (draft.selectedDate) setSelectedDate(draft.selectedDate);
          if (draft.selectedTime) setSelectedTime(draft.selectedTime);
          if (draft.manualAddress) setManualAddress(draft.manualAddress);
          if (draft.manualLocationInput) setManualLocationInput(draft.manualLocationInput);
          if (draft.userLocation) setUserLocation(draft.userLocation);
          if (draft.selectedDoctor) setSelectedDoctor(draft.selectedDoctor);
        }
      } catch (error) {
        // Silently handle authentication errors - user might not be logged in
        if (error.response?.status !== 403) {
          console.error('Error loading booking draft:', error);
        }
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Date and Time Selection State
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [showDateTimeModal, setShowDateTimeModal] = useState(false);
  
  const [topRatedDoctors, setTopRatedDoctors] = useState([]);
  const [unavailableDoctors, setUnavailableDoctors] = useState([]);
  const [suggestionModal, setSuggestionModal] = useState({
    show: false,
    doctor: null,
    currentDate: null,
    currentTime: null,
    suggestedSlot: null,
    availableSlots: []
  });

  // Auto-scroll to selected doctor widget on mobile when doctor is selected
  useEffect(() => {
    if (selectedDoctor && selectedDoctorWidgetRef.current) {
      // Check if we're on mobile (screen width < 1024px, which is Tailwind's lg breakpoint)
      const isMobile = window.innerWidth < 1024;
      if (isMobile) {
        // Small delay to ensure DOM has updated
        setTimeout(() => {
          if (selectedDoctorWidgetRef.current) {
            selectedDoctorWidgetRef.current.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'start',
              inline: 'nearest'
            });
          }
        }, 150);
      }
    }
  }, [selectedDoctor]);

  // Persist progress to localStorage whenever key fields change
  useEffect(() => {
    const draft = {
      page: 'doctor-selection',
      selectedDate,
      selectedTime,
      manualAddress,
      manualLocationInput,
      userLocation,
      selectedDoctor,
    };
    saveDraft('bookingDraft', draft).catch((error) => {
      // Silently handle authentication errors
      if (error.response?.status !== 403) {
        console.error('Error saving booking draft:', error);
      }
    });
  }, [selectedDate, selectedTime, manualAddress, manualLocationInput, userLocation, selectedDoctor]);

  useEffect(() => {
    return () => {
      clearLocationWatch(locationWatchRef.current);
    };
  }, []);

  // Equipment Rental State
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);
  const [showRentalModal, setShowRentalModal] = useState(false);
  const [rentalStartDate, setRentalStartDate] = useState('');

  // Equipment List
  const equipmentList = [
    {
      id: 1,
      name: 'Oxygen Generator 5 Liters',
      category: 'Oxygen Equipment',
      description: 'Portable oxygen concentrator for home use',
      icon: '🫁'
    },
    {
      id: 2,
      name: 'Oxygen Generator 10 Liters',
      category: 'Oxygen Equipment',
      description: 'High-flow oxygen concentrator for continuous use',
      icon: '🫁'
    },
    {
      id: 3,
      name: 'CPAP Machine',
      category: 'Sleep Equipment',
      description: 'Continuous Positive Airway Pressure machine for sleep apnea',
      icon: '😴'
    },
    {
      id: 4,
      name: 'CPAP Mask',
      category: 'Sleep Equipment',
      description: 'Comfortable mask for CPAP therapy',
      icon: '😴'
    },
    {
      id: 5,
      name: 'BiPAP Machine',
      category: 'Sleep Equipment',
      description: 'Bilevel Positive Airway Pressure machine',
      icon: '😴'
    },
    {
      id: 6,
      name: 'Oxygen Cylinder 10 Liters',
      category: 'Oxygen Equipment',
      description: 'Portable oxygen cylinder for mobility',
      icon: '🫁'
    },
    {
      id: 7,
      name: 'Oxygen Cylinder 15 Liters',
      category: 'Oxygen Equipment',
      description: 'Medium capacity oxygen cylinder',
      icon: '🫁'
    },
    {
      id: 8,
      name: 'Oxygen Cylinder 40 Liters',
      category: 'Oxygen Equipment',
      description: 'Large capacity oxygen cylinder for extended use',
      icon: '🫁'
    },
    {
      id: 9,
      name: 'Oxygen Regulator',
      category: 'Oxygen Equipment',
      description: 'Flow control regulator for oxygen cylinders',
      icon: '🫁'
    },
    {
      id: 10,
      name: 'Patient Monitor Rental',
      category: 'Monitoring Equipment',
      description: 'Multi-parameter patient monitoring system',
      icon: '📊'
    },
    {
      id: 11,
      name: 'Suction Machine Rental',
      category: 'Medical Equipment',
      description: 'Portable suction device for medical procedures',
      icon: '💉'
    },
    {
      id: 12,
      name: 'Manual Bed Rental',
      category: 'Hospital Beds',
      description: 'Manual adjustment hospital bed',
      icon: '🛏️'
    },
    {
      id: 13,
      name: 'Automatic Bed Rental',
      category: 'Hospital Beds',
      description: 'Electric adjustment hospital bed with remote control',
      icon: '🛏️'
    },
    {
      id: 14,
      name: 'Wheelchair Rental',
      category: 'Mobility Equipment',
      description: 'Standard manual wheelchair',
      icon: '♿'
    },
    {
      id: 15,
      name: 'Electric Wheelchair Rental',
      category: 'Mobility Equipment',
      description: 'Motorized wheelchair with joystick control',
      icon: '♿'
    },
    {
      id: 16,
      name: 'Suction Device Rental',
      category: 'Medical Equipment',
      description: 'Advanced suction device for medical procedures',
      icon: '💉'
    }
  ];

  const rentalDurations = [
    { id: 'week', name: '1 Week', days: 7, icon: '📅' },
    { id: '15days', name: '15 Days', days: 15, icon: '📅' },
    { id: 'month', name: '30 Days', days: 30, icon: '📅' }
  ];

  // Equipment pricing for different durations
  const equipmentPricing = {
    1: { week: 1500, '15days': 2000, month: 3000 }, // Oxygen Generator 5 Liters
    2: { week: 2000, '15days': 3000, month: 4500 }, // Oxygen Generator 10 Liters
    3: { week: 1500, '15days': 2000, month: 3000 }, // CPAP Machine
    4: { week: 600, '15days': 600, month: 600 },     // CPAP Mask
    5: { week: 2000, '15days': 3000, month: 4500 }, // BiPAP Machine
    6: { week: 1000, '15days': 1250, month: 1750 }, // Oxygen Cylinder 10 Liters
    7: { week: 1000, '15days': 1250, month: 1750 }, // Oxygen Cylinder 15 Liters (same as 10L)
    8: { week: 1250, '15days': 1500, month: 2000 }, // Oxygen Cylinder 40 Liters
    9: { week: 350, '15days': 350, month: 350 },     // Oxygen Regulator
    10: { week: 1500, '15days': 2000, month: 3000 }, // Patient Monitor Rental
    11: { week: 1250, '15days': 1500, month: 2000 }, // Suction Machine Rental
    12: { week: 1500, '15days': 2000, month: 3000 }, // Manual Bed Rental
    13: { week: 3000, '15days': 4500, month: 6500 }, // Automatic Bed Rental
    14: { week: 1250, '15days': 1500, month: 2000 }, // Wheelchair Rental
    15: { week: 1750, '15days': 2500, month: 4000 }, // Electric Wheelchair Rental
    16: { week: 1250, '15days': 1500, month: 2000 }  // Suction Device Rental
  };

  const categories = [...new Set(equipmentList.map(item => item.category))];



  const { user } = useAuth();

  const handleRentNow = async () => {
    if (selectedEquipment && selectedDuration && rentalStartDate) {
      try {
        const price = equipmentPricing[selectedEquipment.id]?.[selectedDuration.id];
        if (!price) {
          showError('Pricing not available for this equipment and duration.');
          return;
        }

        // Create customer object
        const customer = {
          name: user?.name || 'Customer',
          phone: user?.phone || 'Not provided'
        };

        // Call the backend API to generate WhatsApp message
        const response = await fetch('/api/equipment-rental/whatsapp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            equipment: selectedEquipment,
            duration: selectedDuration,
            price: price,
            startDate: rentalStartDate,
            customer: customer
          }),
        });

        const data = await response.json();

        if (response.ok && data.whatsappLink) {
          // Open WhatsApp with the generated message
          window.open(data.whatsappLink, '_blank');
          showSuccess('WhatsApp message prepared! Please complete your rental request.');
          setShowRentalModal(false);
        } else {
          // Fallback to simple WhatsApp message
          const startDateText = new Date(rentalStartDate).toLocaleDateString('en-GB');
          const message = `🏥 *MEDICAL EQUIPMENT RENTAL REQUEST* 🏥

👤 *Customer Details:*
• Name: ${customer.name}
• Phone: ${customer.phone}

🩺 *Equipment Details:*
• Equipment: ${selectedEquipment.name}
• Category: ${selectedEquipment.category}
• Description: ${selectedEquipment.description}

📅 *Rental Details:*
• Duration: ${selectedDuration.name} (${selectedDuration.days} days)
• Start Date: ${startDateText}
• Total Price: $${price}

💰 *Payment Information:*
• Rental Cost: $${price}
• Payment Method: To be discussed

Please confirm this rental request and provide delivery details.

---
*Sent from ${t('websiteName')} Medical Equipment Rental*`;

          const whatsappUrl = `https://wa.me/201044225388?text=${encodeURIComponent(message)}`;
          window.open(whatsappUrl, '_blank');
          showSuccess('WhatsApp message prepared! Please complete your rental request.');
          setShowRentalModal(false);
        }
      } catch (error) {
        console.error('Error generating WhatsApp message:', error);
        showError('Failed to prepare WhatsApp message. Please try again.');
      }
    }
  };

  const handleCloseModal = () => {
    setShowRentalModal(false);
    setSelectedEquipment(null);
    setSelectedDuration(null);
    setRentalStartDate('');
  };

  // Permission-aware location with accuracy validation and improvement
  const handleUseCurrentLocation = async ({ closeModalOnSuccess = true } = {}) => {
    if (!('geolocation' in navigator)) {
      showError('Geolocation is not supported by your browser');
      return;
    }

    const ACCEPTABLE_ACCURACY_M = 150;
    setIsRequestingLocation(true);
    setLocationPermission('requesting');

    const result = await requestUserLocation({
      highAccuracyOptions: { enableHighAccuracy: true, timeout: 45000, maximumAge: 0 },
      lowAccuracyOptions: { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    });

    setIsRequestingLocation(false);

    if (
      result.status === GeolocationRequestStatus.GRANTED ||
      result.status === GeolocationRequestStatus.LOW_ACCURACY
    ) {
      const { latitude, longitude, accuracy } = result.coords;

      setUserLocation({ latitude, longitude, accuracy });
      getAddressFromCoordinates(latitude, longitude);
      setLocationPermission('granted');

      if (accuracy <= ACCEPTABLE_ACCURACY_M) {
        showInfo(`Location captured. Accuracy ≈ ${Math.round(accuracy)}m`);
      } else {
        showWarning(`Low precision fix (~${Math.round(accuracy)}m). Improving accuracy...`);
      }

      if (closeModalOnSuccess) {
        setShowLocationModal(false);
      }

      clearLocationWatch(locationWatchRef.current);
      locationWatchRef.current = watchUserLocation(
        (pos) => {
          const { latitude: la, longitude: lo, accuracy: acc } = pos.coords;
          setUserLocation((prev) => {
            if (!prev || acc < prev.accuracy) {
              getAddressFromCoordinates(la, lo);
              return { latitude: la, longitude: lo, accuracy: acc };
            }
            return prev;
          });
        },
        (error) => {
          if (error?.code === 1) {
            setLocationPermission('denied');
            showWarning('Location permission denied. Enable it in your browser settings and try again.');
            clearLocationWatch(locationWatchRef.current);
          }
        },
        { enableHighAccuracy: true, timeout: 30000, maximumAge: 10000 },
      );

      return;
    }

    if (result.status === GeolocationRequestStatus.BLOCKED) {
      setLocationPermission('denied');
      showWarning(result.message || 'Location is blocked. Enable it in your browser settings and try again.');
      return;
    }

    if (result.status === GeolocationRequestStatus.UNSUPPORTED) {
      setLocationPermission('denied');
      showError(result.message);
      return;
    }

    setLocationPermission('denied');
    showWarning(result.message || 'Could not get your location. Please enter your address manually.');
  };

  // Force fresh GPS location with multiple attempts
  const forceFreshLocation = () => {
    if (isRequestingLocation) return;
    // Clear existing data
    setUserLocation(null);
    setManualAddress('');

    // Show progress message
    showInfo(
      '🔄 Getting fresh GPS location...\n📍 Go outside if possible\n📍 Wait 30-60 seconds\n📍 Keep device still',
    );

    handleUseCurrentLocation({ closeModalOnSuccess: false });
  };

  // Enhanced address conversion with multiple APIs
  const getAddressFromCoordinates = async (latitude, longitude) => {

    
    try {
      // Try Nominatim first
      const nominatimResponse = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1&accept-language=en`
      );
      
      if (nominatimResponse.ok) {
        const data = await nominatimResponse.json();
        const address = data.display_name;

        setManualAddress(address);
        return;
      }
    } catch (error) {

    }

    try {
      // Fallback: Try Google Geocoding API (if available)
      const googleResponse = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=YOUR_GOOGLE_API_KEY`
      );
      
      if (googleResponse.ok) {
        const data = await googleResponse.json();
        if (data.results && data.results[0]) {
          const address = data.results[0].formatted_address;

          setManualAddress(address);
          return;
        }
      }
    } catch (error) {

    }

    // Final fallback: Simple coordinates
    const fallbackAddress = `GPS Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;

    setManualAddress(fallbackAddress);
  };

  const generateGoogleMapsLink = (latitude, longitude) => {
    return `https://www.google.com/maps?q=${latitude},${longitude}`;
  };

  // Handle manual location input
  const handleManualLocationSubmit = () => {
    if (manualLocationInput.trim()) {
      setManualAddress(manualLocationInput.trim());
      setShowLocationModal(false);

    }
  };

  const handleLocationShare = () => {
    if (userLocation) {
      const mapsLink = generateGoogleMapsLink(userLocation.latitude, userLocation.longitude);
      if (navigator.share) {
        navigator.share({
          title: 'My Location',
          text: 'Here is my location for the doctor visit',
          url: mapsLink
        });
      } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(mapsLink);
        showSuccess('📍 Location link copied to clipboard!');
      }
    }
  };



  // Validate GPS coordinates to ensure they're not defaulting to Egypt
  const validateGPSLocation = (latitude, longitude) => {
    // Egypt coordinates range (approximate)
    const egyptBounds = {
      north: 31.8,
      south: 22.0,
      east: 36.9,
      west: 24.7
    };
    
    // Check if coordinates are within Egypt bounds
    const isInEgypt = (
      latitude >= egyptBounds.south && 
      latitude <= egyptBounds.north && 
      longitude >= egyptBounds.west && 
      longitude <= egyptBounds.east
    );
    

    
    // If coordinates are exactly Cairo default (30.0444, 31.2357), it's likely cached
    const isCairoDefault = (
      Math.abs(latitude - 30.0444) < 0.001 && 
      Math.abs(longitude - 31.2357) < 0.001
    );
    
    if (isCairoDefault) {

      return false;
    }
    
    return true;
  };



  // Generate available time slots for a given date
  const generateTimeSlots = (date) => {
    const timeSlots = [];
    const startHour = 8; // 8 AM
    const endHour = 20; // 8 PM
    
    for (let hour = startHour; hour < endHour; hour++) {
      timeSlots.push({
        value: `${hour.toString().padStart(2, '0')}:00`,
        label: `${hour === 12 ? 12 : hour % 12}:00 ${hour >= 12 ? 'PM' : 'AM'}`
      });
    }
    
    return timeSlots;
  };

  // Fetch available doctors based on location, date, and time
  const fetchAvailableDoctors = async (location, date, time) => {
    try {
      setLoading(true);
      
      const requestData = {
        location: location,
        date: date,
        time: time,
        service: selectedService?.title
      };
      
      console.log('🔍 Fetching available doctors with data:', requestData);
      
      // Call backend API to get available doctors
      const response = await fetch('/api/doctors/available', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const data = await response.json();
        const availableDoctors = data.doctors || [];
        
        // Map doctors to include computed fields
        const doctorsWithAvailability = availableDoctors.map(doctor => ({
          ...doctor,
          id: doctor._id,
          reviewCount: Math.floor(Math.random() * 200) + 20,
          experience: `${Math.floor(Math.random() * 20) + 5} years`,
          image: "https://images.pexels.com/photos/3376790/pexels-photo-3376790.jpeg?auto=compress&cs=tinysrgb&w=400",
          nextAvailable: `${date} at ${time}`,
          isTopRated: doctor.rating >= 4.5,
          isAvailable: true
        }));
        
        setDoctors(doctorsWithAvailability);
        setTopRatedDoctors(doctorsWithAvailability.filter(doctor => doctor.isTopRated));

        // Also fetch and compute unavailable doctors with nearest slot
        await computeUnavailableDoctors(location, date, time, doctorsWithAvailability);
      } else {
        // Fallback to fetching all doctors if API fails
        const response = await getAllDoctors();
        const fetchedDoctors = response.data.doctors || [];
        
        // Filter doctors by selected service specialty
        const serviceDoctors = selectedService 
          ? fetchedDoctors.filter(doctor => doctor.specialty === selectedService.title)
          : fetchedDoctors;
        
        const doctorsWithAvailability = serviceDoctors.map(doctor => ({
          ...doctor,
          id: doctor._id,
          reviewCount: Math.floor(Math.random() * 200) + 20,
          experience: `${Math.floor(Math.random() * 20) + 5} years`,
          image: "https://images.pexels.com/photos/3376790/pexels-photo-3376790.jpeg?auto=compress&cs=tinysrgb&w=400",
          nextAvailable: 'Check availability',
          isTopRated: doctor.rating >= 4.5,
          isAvailable: true
        }));
        
        setDoctors(doctorsWithAvailability);
        setTopRatedDoctors(doctorsWithAvailability.filter(doctor => doctor.isTopRated));
        await computeUnavailableDoctors(location, date, time, doctorsWithAvailability);
      }
    } catch (error) {
      console.error('Error fetching available doctors:', error);
      showError('Failed to fetch available doctors. Please try again.');
      setDoctors([]);
      setTopRatedDoctors([]);
      setUnavailableDoctors([]);
    } finally {
      setLoading(false);
    }
  };

  // Compute and list unavailable doctors with nearest available slot
  const computeUnavailableDoctors = async (location, date, time, alreadyAvailable) => {
    try {
      const allResp = await getAllDoctors();
      const all = allResp.data.doctors || [];
      const availableIds = new Set((alreadyAvailable || []).map(d => d._id || d.id));

      // Optional: filter by service
      const filtered = selectedService 
        ? all.filter(d => d.specialty === selectedService.title)
        : all;

      const notAvailable = filtered.filter(d => !availableIds.has(d._id));

      const computeNextSlot = (availability, fromDate, atTime) => {
        if (!availability) return null;
          const order = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
        const base = fromDate ? new Date(fromDate) : new Date();
        const startIdx = base.getDay();
        for (let i = 0; i < 14; i++) {
          const idx = (startIdx + i) % 7;
            const dayKey = order[idx];
          const day = availability[dayKey];
            if (day?.available && day?.hours?.start) {
            // If same day and a time is chosen, propose the next time not before selected time
            if (i === 0 && atTime) {
              const afterSelected = atTime <= day.hours.end ? Math.max(atTime, day.hours.start) : null;
              if (!afterSelected) {
                continue; // try next day
              }
            }
            const target = new Date(base);
            target.setDate(base.getDate() + i);
              const label = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : dayKey.charAt(0).toUpperCase() + dayKey.slice(1);
            return { label, date: target.toISOString().slice(0,10), time: day.hours.start };
            }
          }
          return null;
        };

      const enriched = notAvailable.map(d => {
        const next = computeNextSlot(d.availability, date, time);
          return {
          ...d,
          id: d._id,
          nextAvailableInfo: next,
        };
      }).filter(d => d.nextAvailableInfo);

      setUnavailableDoctors(enriched);
    } catch (e) {
      setUnavailableDoctors([]);
    }
  };

  // Handle date selection
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setSelectedTime(''); // Reset time when date changes
    setAvailableTimeSlots(generateTimeSlots(date));
    // Clear doctors until time is selected
        setDoctors([]);
        setTopRatedDoctors([]);
    setShowDateTimeModal(false);
  };

  // Handle time selection
  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setShowDateTimeModal(false);
    
    // Fetch available doctors for the selected date and time
    if (selectedDate && manualAddress) {
      fetchAvailableDoctors(manualAddress, selectedDate, time);
    }
  };

  // Fetch only after both date and time are selected
  useEffect(() => {
    const hasLocation = !!userLocation || !!manualAddress;
    if (selectedService && selectedDate && selectedTime && hasLocation) {
      // Prefer precise coordinates over address text to avoid geocoding drift
      const locationForQuery = userLocation ? `${userLocation.latitude},${userLocation.longitude}` : (manualAddress || null);
      fetchAvailableDoctors(locationForQuery, selectedDate, selectedTime);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedService, selectedDate, selectedTime, manualAddress, userLocation]);

  const getDoctorKey = (d) => d?._id || d?.id || d?.slug || d?.name || null;

  const handleDoctorSelect = (doctor) => {
    // Check if doctor is available for the selected date and time
    if (selectedDate && selectedTime) {
      const isAvailable = checkDoctorAvailability(doctor, selectedDate, selectedTime);
      
      if (!isAvailable) {
        // Get all available slots for this doctor
        const allAvailableSlots = getAllAvailableSlots(doctor, selectedDate);
        
        if (allAvailableSlots.length > 0) {
          // Show suggestion modal with all available slots
          setSuggestionModal({
            show: true,
            doctor: doctor,
            currentDate: selectedDate,
            currentTime: selectedTime,
            suggestedSlot: null,
            availableSlots: allAvailableSlots
          });
          // Tentatively select the doctor so the sidebar reflects the choice
          const normalized = { ...doctor, id: getDoctorKey(doctor) };
          setSelectedDoctor(normalized);
          // Auto-scroll is handled by useEffect watching selectedDoctor
          return; // Don't select the doctor yet
        } else {
          showError(`Doctor ${doctor.name} is not available and no future slots were found. Please try a different doctor.`);
          return;
        }
      }
    }
    
    // Normalize id for consistent comparisons
    const normalized = { ...doctor, id: getDoctorKey(doctor) };
    setSelectedDoctor(normalized);
    // Auto-scroll is handled by useEffect watching selectedDoctor
  };

  // Function to check if a doctor is available for a specific date and time
  const checkDoctorAvailability = (doctor, date, time) => {
    if (!doctor || !date || !time) {
      return false;
    }

    // Check if doctor is generally available
    if (!doctor.isAvailable) {
      return false;
    }

    // Parse the date to get day of week
    const selectedDate = new Date(date);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = dayNames[selectedDate.getDay()];

    // Check if doctor has availability for this day
    const dayAvailability = doctor.availability?.[dayOfWeek];
    
    if (!dayAvailability || !dayAvailability.available) {
      return false;
    }

    // Check if the time is within the doctor's available hours
    const startTime = dayAvailability.hours?.start;
    const endTime = dayAvailability.hours?.end;
    
    if (!startTime || !endTime) {
      return false;
    }

    // Compare times (assuming HH:MM format)
    const isWithinTime = time >= startTime && time <= endTime;
    
    return isWithinTime;
  };

  // Function to get doctor's available time for the selected date
  const getDoctorAvailableTime = (doctor, date) => {
    if (!doctor || !date) {
      return null;
    }

    // Check if doctor is generally available
    if (!doctor.isAvailable) {
      return { available: false, message: 'Not available' };
    }

    // Parse the date to get day of week
    const selectedDate = new Date(date);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = dayNames[selectedDate.getDay()];

    // Check if doctor has availability for this day
    const dayAvailability = doctor.availability?.[dayOfWeek];
    if (!dayAvailability || !dayAvailability.available) {
      return { available: false, message: 'Not available today' };
    }

    // Get available hours
    const startTime = dayAvailability.hours?.start;
    const endTime = dayAvailability.hours?.end;
    
    if (!startTime || !endTime) {
      return { available: false, message: 'Hours not specified' };
    }

    // Format time for display
    const formatTime = (time) => {
      if (!time) return '';
      const [hours, minutes] = time.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const displayHour = hour % 12 || 12;
      return `${displayHour}:${minutes} ${ampm}`;
    };

    return {
      available: true,
      message: `${formatTime(startTime)} - ${formatTime(endTime)}`,
      startTime,
      endTime
    };
  };

  // Function to find the nearest available slot for a doctor
  const findNearestAvailableSlot = (doctor, currentDate, currentTime) => {
    if (!doctor || !currentDate || !currentTime) {
      return null;
    }

    // Check if doctor is generally available
    if (!doctor.isAvailable) {
      return null;
    }

    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDateObj = new Date(currentDate);
    
    // Look for available slots in the next 14 days
    for (let i = 0; i < 14; i++) {
      const checkDate = new Date(currentDateObj);
      checkDate.setDate(currentDateObj.getDate() + i);
      
      const dayOfWeek = dayNames[checkDate.getDay()];
      const dayAvailability = doctor.availability?.[dayOfWeek];
      
      if (dayAvailability && dayAvailability.available) {
        const startTime = dayAvailability.hours?.start;
        const endTime = dayAvailability.hours?.end;
        
        if (startTime && endTime) {
          // If it's the same day, find the next available time slot
          if (i === 0) {
            // Check if there are any time slots after the current time
            const timeSlots = generateTimeSlots();
            const currentTimeIndex = timeSlots.findIndex(slot => slot.value === currentTime);
            
            for (let j = currentTimeIndex + 1; j < timeSlots.length; j++) {
              const slotTime = timeSlots[j].value;
              if (slotTime >= startTime && slotTime <= endTime) {
                return {
                  date: checkDate.toISOString().split('T')[0],
                  time: slotTime,
                  label: timeSlots[j].label,
                  isToday: true,
                  daysFromNow: i
                };
              }
            }
          } else {
            // For future days, return the first available time slot
            const timeSlots = generateTimeSlots();
            const firstAvailableSlot = timeSlots.find(slot => 
              slot.value >= startTime && slot.value <= endTime
            );
            
            if (firstAvailableSlot) {
              return {
                date: checkDate.toISOString().split('T')[0],
                time: firstAvailableSlot.value,
                label: firstAvailableSlot.label,
                isToday: false,
                daysFromNow: i
              };
            }
          }
        }
      }
    }
    
    return null;
  };

  // Function to get all available slots for a doctor
  const getAllAvailableSlots = (doctor, currentDate) => {
    if (!doctor || !currentDate) {
      return [];
    }

    // Check if doctor is generally available
    if (!doctor.isAvailable) {
      return [];
    }

    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const currentDateObj = new Date(currentDate);
    const availableSlots = [];
    
    // Look for available slots in the next 14 days
    for (let i = 0; i < 14; i++) {
      const checkDate = new Date(currentDateObj);
      checkDate.setDate(currentDateObj.getDate() + i);
      
      const dayOfWeek = dayNames[checkDate.getDay()];
      const dayAvailability = doctor.availability?.[dayOfWeek];
      
      if (dayAvailability && dayAvailability.available) {
        const startTime = dayAvailability.hours?.start;
        const endTime = dayAvailability.hours?.end;
        
        if (startTime && endTime) {
          // Generate time slots every 30 minutes
          const timeSlots = generateTimeSlots();
          
          timeSlots.forEach(slot => {
            if (slot.value >= startTime && slot.value <= endTime) {
              const isToday = i === 0;
              const daysFromNow = i;
              
              availableSlots.push({
                date: checkDate.toISOString().split('T')[0],
                time: slot.value,
                label: slot.label,
                isToday,
                daysFromNow,
                dayOfWeek: dayOfWeek.charAt(0).toUpperCase() + dayOfWeek.slice(1)
              });
            }
          });
        }
      }
    }
    
    return availableSlots;
  };

  const handleContinue = () => {
    if (!manualAddress.trim()) {
      showError('Please provide your address or share location');
      return;
    }

    if (!selectedDate) {
      showError('Please select a date for your appointment');
      return;
    }

    if (!selectedTime) {
      showError('Please select a time for your appointment');
      return;
    }

    if (!selectedDoctor) {
      showError('Please select a doctor');
      return;
    }

    // Check if the selected doctor is available for the chosen date and time
    const isDoctorAvailable = checkDoctorAvailability(selectedDoctor, selectedDate, selectedTime);
    if (!isDoctorAvailable) {
      const allAvailableSlots = getAllAvailableSlots(selectedDoctor, selectedDate);
      if (allAvailableSlots.length > 0) {
        setSuggestionModal({
          show: true,
          doctor: selectedDoctor,
          currentDate: selectedDate,
          currentTime: selectedTime,
          suggestedSlot: null,
          availableSlots: allAvailableSlots
        });
        return;
      }
      showError(`Doctor ${selectedDoctor.name} is not available and no future slots were found. Please try a different doctor.`);
      return;
    }

    const bookingData = {
      selectedDoctor,
      selectedService,
      userLocation,
      address: manualAddress,
      selectedDate,
      selectedTime,
      googleMapsLink: userLocation ? generateGoogleMapsLink(userLocation.latitude, userLocation.longitude) : null
    };

    // Clear draft after successful step advance
      saveDraft('bookingDraft', null).catch((error) => {
        // Silently handle authentication errors
        if (error.response?.status !== 403) {
          console.error('Error clearing booking draft:', error);
        }
      });
    navigate('/patient-details', { state: { bookingData } });
  };

  const handleBack = () => {
    // Navigate back to services page
    navigate('/services');
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const getAvailabilityStatus = (doctor) => {
    // Prefer explicit isAvailable; fallback to weekly schedule
    if (typeof doctor.isAvailable === 'boolean') {
      return { available: doctor.isAvailable, nextSlot: doctor.nextAvailable || null };
    }
    const weekly = doctor.availability || {};
    const hasAny = Object.values(weekly).some((d) => d && d.available);
    return { available: hasAny, nextSlot: doctor.nextAvailable || null };
  };

    // Show equipment rental interface for rent-equipment service
  if (selectedService?.id === 'rent-equipment') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="bg-white border-b border-gray-200 mb-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('rentMedicalEquipment')}</h1>
                  <p className="text-gray-600">{t('chooseEquipmentAndDuration')}</p>
                </div>
                <button
                  onClick={() => navigate('/services')}
                  className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('backToServices')}</span>
                </button>
              </div>
            </div>
          </div>



          {/* Equipment Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {equipmentList.map((equipment) => (
              <div
                key={equipment.id}
                onClick={() => {
                  setSelectedEquipment(equipment);
                  setShowRentalModal(true);
                }}
                className="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-xl transition-all duration-300 hover:scale-105 border-2 border-transparent hover:border-blue-300"
              >
                <div className="text-center">
                  <div className="text-4xl mb-4">{equipment.icon}</div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{equipment.name}</h3>
                  <p className="text-gray-600 text-sm mb-3">{equipment.description}</p>
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {equipment.category}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Equipment Rental Modal */}
          {showRentalModal && selectedEquipment && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  {/* Modal Header */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="text-3xl">{selectedEquipment.icon}</div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">{selectedEquipment.name}</h2>
                        <p className="text-gray-600">{selectedEquipment.description}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setShowRentalModal(false);
                        setSelectedEquipment(null);
                        setSelectedDuration(null);
                        setRentalStartDate('');
                      }}
                      className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  {/* Duration Selection */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('selectRentalDuration')}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {rentalDurations.map((duration) => {
                        const price = equipmentPricing[selectedEquipment.id]?.[duration.id];
                        return (
                          <div
                            key={duration.id}
                            onClick={() => setSelectedDuration(duration)}
                            className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 text-center ${
                              selectedDuration?.id === duration.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <div className="text-2xl mb-2">📅</div>
                            <h3 className="font-semibold text-gray-900 mb-1">{duration.name}</h3>
                            <p className="text-sm text-gray-600 mb-2">{duration.days} days</p>
                            {price && (
                              <div className="bg-green-50 rounded-lg p-2 mb-2">
                                <p className="text-lg font-bold text-green-600">EGP {price}</p>
                                <p className="text-xs text-green-600">per {duration.name.toLowerCase()}</p>
                              </div>
                            )}
                            {selectedDuration?.id === duration.id && (
                              <div className="text-blue-500 text-2xl">✓</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Start Date Selection */}
                  {selectedDuration && (
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">{t('selectStartDate')}</h3>
                      <input
                        type="date"
                        value={rentalStartDate}
                        onChange={(e) => setRentalStartDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <p className="text-sm text-gray-500 mt-2">
                        {t('selectStartDateDescription')}
                      </p>
                    </div>
                  )}

                  {/* Summary and Action */}
                  {selectedDuration && rentalStartDate && (
                    <div className="bg-gray-50 rounded-xl p-4 mb-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">{t('rentalSummary')}</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">{t('equipment')}:</span>
                          <span className="font-medium">{selectedEquipment.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">{t('duration')}:</span>
                          <span className="font-medium">{selectedDuration.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">{t('startDate')}:</span>
                          <span className="font-medium">{new Date(rentalStartDate).toLocaleDateString('en-GB')}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">{t('totalCost')}:</span>
                          <span className="font-bold text-green-600">
                            EGP {equipmentPricing[selectedEquipment.id]?.[selectedDuration.id]}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Delivery:</span>
                          <span className="font-semibold text-green-600">FREE (limited-time offer)</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <button
                      onClick={() => {
                        setShowRentalModal(false);
                        setSelectedEquipment(null);
                        setSelectedDuration(null);
                        setRentalStartDate('');
                      }}
                      className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      {t('cancel')}
                    </button>
                    <button
                      onClick={handleRentNow}
                      disabled={!selectedDuration || !rentalStartDate}
                      className="flex-1 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      <span>{t('rentNowViaWhatsApp')}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('selectYourDoctor')}</h1>
              <p className="text-gray-600">
                {selectedService ? `${t('for')} ${selectedService.title}` : t('chooseFromExpertDoctors')}
              </p>
            </div>
            <button
              onClick={() => navigate('/services')}
              className="flex items-center space-x-2 bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-4 py-2 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t('backToServices')}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Service Details Card */}
            {selectedService && (
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-lg">
                      {selectedService.icon || '🏥'}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{selectedService.title}</h3>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {selectedService.description || 'Professional medical service provided by experienced healthcare professionals.'}
                </p>
              </div>
            )}

            {/* Date and Time Selection */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                  <Calendar className="w-5 h-5" />
                  <span>Select Date & Time</span>
                </h2>
                {(selectedDate || selectedTime) && (
                  <button
                    onClick={() => {
                      setSelectedDate('');
                      setSelectedTime('');
                      setAvailableTimeSlots([]);
                    }}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Clear Selection
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Date Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedTime(''); // Reset time when date changes
                      setAvailableTimeSlots(generateTimeSlots(e.target.value));
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent"
                  />
                </div>
                
                {/* Time Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Time
                  </label>
                  <select
                    value={selectedTime}
                    onChange={(e) => {
                      setSelectedTime(e.target.value);
                      // Fetch available doctors when time is selected
                      if (selectedDate && manualAddress && e.target.value) {
                        fetchAvailableDoctors(manualAddress, selectedDate, e.target.value);
                      }
                    }}
                    disabled={!selectedDate}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#135052] focus:border-transparent disabled:bg-gray-100"
                  >
                    <option value="">Choose time...</option>
                    {availableTimeSlots.map((slot) => (
                      <option key={slot.value} value={slot.value}>
                        {slot.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              {selectedDate && selectedTime && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-green-800 text-sm">
                    <strong>Selected:</strong> {new Date(selectedDate).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })} at {selectedTime}
                  </p>
                </div>
              )}
            </div>

            {/* Location Section */}
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 flex items-center space-x-2">
                  <MapPin className="w-5 h-5" />
                  <span>Your Location</span>
                </h2>
                {userLocation && (
                  <button
                    onClick={handleLocationShare}
                    className="flex items-center space-x-2 bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 transition-colors text-sm"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Location</span>
                  </button>
                )}
              </div>
              
              <div className="space-y-4">
                {!userLocation ? (
                  <div className="text-center py-6">
                    <Navigation className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">{t('shareLocationForAccurateVisits')}</p>
                    <button
                      onClick={() => setShowLocationModal(true)}
                      className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white px-6 py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 flex items-center space-x-2 mx-auto"
                    >
                      <MapPin className="w-4 h-4" />
                      <span>Share My Location</span>
                    </button>
                    {locationPermission === 'denied' && (
                      <p className="mt-3 text-sm text-amber-600">
                        Enable location for this site in your browser settings, then try again.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-900 font-medium">Location Captured</p>
                        <p className="text-gray-600 text-sm">{manualAddress}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={forceFreshLocation}
                          disabled={isRequestingLocation}
                          className={`text-sm flex items-center space-x-1 ${
                            isRequestingLocation
                              ? 'text-gray-400 cursor-not-allowed'
                              : 'text-green-600 hover:text-green-700'
                          }`}
                          title={t('refreshLocation')}
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                          </svg>
                          <span>Refresh</span>
                        </button>
                        <button
                          onClick={() => setShowLocationModal(true)}
                          className="text-blue-600 hover:text-blue-700 text-sm"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Top Rated Doctors section removed */}

            {/* All Doctors */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-6">All Available Doctors</h2>
              {!selectedDate || !selectedTime ? (
                <p className="text-gray-500">Select date and time to load doctors.</p>
              ) : (
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                  {doctors.map((doctor, index) => {
                  const availability = getAvailabilityStatus(doctor);
                  return (
                    <div
                      key={getDoctorKey(doctor) || index}
                      onClick={() => handleDoctorSelect(doctor)}
                      className={`bg-white rounded-2xl p-6 border-2 cursor-pointer transition-all duration-300 hover:scale-105 ${
                        (getDoctorKey(selectedDoctor) && getDoctorKey(doctor) && getDoctorKey(selectedDoctor) === getDoctorKey(doctor))
                          ? 'border-blue-400 shadow-lg shadow-blue-400/25'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-6">
                        {/* Doctor Image */}
                        <div className="flex-shrink-0">
                          <div className="w-20 h-20 bg-gradient-to-br from-[#135052] to-[#ACC7C1] rounded-full flex items-center justify-center">
                            <span className="text-white text-2xl font-bold">
                              {doctor.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        
                        {/* Doctor Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-1">{doctor.name}</h3>
                              <p className="text-blue-600 font-medium">{doctor.specialty}</p>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span className="text-gray-900 font-medium">{doctor.rating || 4.0}</span>
                            </div>
                          </div>
                          
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{doctor.bio || t('professionalDoctorProvidingQualityHealthcare')}</p>
                          
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-2">
                              <Clock className="w-4 h-4" />
                              <span className={(() => {
                                if (!selectedDate) return 'text-gray-500';
                                const availability = getDoctorAvailableTime(doctor, selectedDate);
                                return availability?.available ? 'text-green-600' : 'text-red-500';
                              })()}>
                                {selectedDate ? (() => {
                                  const availability = getDoctorAvailableTime(doctor, selectedDate);
                                  return availability ? availability.message : 'Select date to see availability';
                                })() : 'Select date to see availability'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Package className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-900 font-semibold">
                                EGP {doctor.price || doctor.doctorprice || 1500}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {/* Selection Indicator */}
                        <div className="flex-shrink-0">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                            (getDoctorKey(selectedDoctor) && getDoctorKey(doctor) && getDoctorKey(selectedDoctor) === getDoctorKey(doctor))
                              ? 'border-blue-500 bg-blue-500'
                              : 'border-gray-300'
                          }`}>
                            {(getDoctorKey(selectedDoctor) && getDoctorKey(doctor) && getDoctorKey(selectedDoctor) === getDoctorKey(doctor)) && (
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              )}
            </div>

            {/* Unavailable Doctors with nearest slot */}
            {selectedDate && selectedTime && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Other Doctors (Next Available)</h2>
                {unavailableDoctors.length === 0 ? (
                  <p className="text-gray-500">No other doctors found.</p>
                ) : (
                  <div className="space-y-4">
                    {unavailableDoctors.map((doctor) => (
                    <div
                      key={doctor.id}
                      onClick={() => handleDoctorSelect(doctor)}
                      className="bg-gray-50 rounded-2xl p-6 border-2 border-gray-200 cursor-pointer transition-all duration-300 hover:scale-105 hover:border-gray-300"
                    >
                      <div className="flex items-center space-x-6">
                        <div className="flex-shrink-0">
                          <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
                            <span className="text-white text-2xl font-bold">
                              {doctor.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-1">{doctor.name}</h3>
                              <p className="text-blue-600 font-medium">{doctor.specialty}</p>
                            </div>
                            {(() => {
                              const isAvail = selectedDate && selectedTime ? checkDoctorAvailability(doctor, selectedDate, selectedTime) : false;
                              return (
                                <span className={`px-2 py-1 text-xs rounded-full ${isAvail ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>
                                  {isAvail ? 'Available' : 'Unavailable'}
                                </span>
                              );
                            })()}
                          </div>
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">{doctor.bio || t('professionalDoctorProvidingQualityHealthcare')}</p>
                          <div className="flex items-center justify-between text-sm">
                            <div className="text-gray-600">
                              Next available: {doctor.nextAvailableInfo?.label}, {doctor.nextAvailableInfo?.date} at {doctor.nextAvailableInfo?.time}
                            </div>
                            <div className="flex items-center space-x-2">
                              <Package className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-900 font-semibold">
                                EGP {doctor.price || doctor.doctorprice || 1500}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Selected Doctor Sidebar */}
          <div className="lg:col-span-1" ref={selectedDoctorWidgetRef}>
            <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm sticky top-8">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Selected Doctor</h3>
              
              {selectedDoctor ? (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="text-lg font-bold text-gray-900 mb-2">{selectedDoctor.name}</h4>
                    <p className="text-blue-600 font-medium mb-2">{selectedDoctor.specialty}</p>
                    <div className="flex items-center space-x-1 mb-2">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-gray-900">{selectedDoctor.rating || 4.5}</span>
                    </div>
                    <div className="flex items-center space-x-2 mb-2">
                      <Package className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-900 font-semibold">
                        EGP {selectedDoctor.price || selectedDoctor.doctorprice || 1500}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm">{selectedDoctor.bio || t('professionalDoctorWithExcellentCare')}</p>
                  </div>
                  
                  
                  <button
                    onClick={handleContinue}
                    disabled={!manualAddress || !selectedDate || !selectedTime}
                    className="w-full bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white py-3 rounded-lg hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Continue to Booking</span>
                  </button>
                  
                  {/* Requirements Status */}
                  <div className="mt-3 space-y-1 text-xs text-gray-500">
                    <div className={`flex items-center space-x-2 ${manualAddress ? 'text-green-600' : 'text-gray-400'}`}>
                      <div className={`w-2 h-2 rounded-full ${manualAddress ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>Location {manualAddress ? 'selected' : 'required'}</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${selectedDate ? 'text-green-600' : 'text-gray-400'}`}>
                      <div className={`w-2 h-2 rounded-full ${selectedDate ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>Date {selectedDate ? 'selected' : 'required'}</span>
                    </div>
                    <div className={`flex items-center space-x-2 ${selectedTime ? 'text-green-600' : 'text-gray-400'}`}>
                      <div className={`w-2 h-2 rounded-full ${selectedTime ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span>Time {selectedTime ? 'selected' : 'required'}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Stethoscope className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-gray-600">{t('selectDoctorToContinue')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>



      {/* Location Permission Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Navigation className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{t('shareYourLocation')}</h3>
                                  <p className="text-gray-600 mb-3">
                    {t('allowLocationAccessDescription')}
                  </p>
                
                {/* Network Access Warning */}
                {window.location.hostname !== 'localhost' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                    <div className="flex items-start space-x-2">
                      <div className="w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-yellow-800 text-xs font-bold">!</span>
                      </div>
                      <div className="text-left">
                        <p className="text-yellow-800 text-sm font-medium">{t('networkAccessNotice')}</p>
                        <p className="text-yellow-700 text-xs">
                          {t('networkAccessNoticeDescription')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <button
                  onClick={() => handleUseCurrentLocation()}
                  disabled={isRequestingLocation}
                  className={`w-full py-3 rounded-lg font-medium text-white transition-all duration-200 ${
                    isRequestingLocation
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-[#135052] to-[#ACC7C1] hover:from-[#0f3d42] hover:to-[#9bb3ad]'
                  }`}
                >
                  {isRequestingLocation ? 'Requesting location…' : 'Use My Current Location'}
                </button>
                {locationPermission === 'denied' && (
                  <p className="text-sm text-amber-600 text-center">
                    Enable location for this site in your browser settings and try again.
                  </p>
                )}
                <button
                  onClick={() => setShowMapPicker(true)}
                  className="w-full bg-white border border-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-50 transition-all duration-200"
                >
                  {t('setOnMap') || 'Set on Map'}
                </button>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">{t('or')}</span>
                  </div>
                </div>
                
                <div className="space-y-3">
                                      <label className="block text-sm font-medium text-gray-700">
                      {t('enterAddressManually')}:
                    </label>
                  <input
                    type="text"
                    value={manualLocationInput}
                    onChange={(e) => setManualLocationInput(e.target.value)}
                    placeholder={t('addressExample')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500">
                    💡 {t('addressTip')}
                  </p>
                  <button
                    onClick={handleManualLocationSubmit}
                    disabled={!manualLocationInput.trim()}
                    className="w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('useManualAddress')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showMapPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-3xl w-full p-4">
            <h3 className="text-lg font-semibold mb-3">{t('selectLocationOnMap') || 'Select Location on Map'}</h3>
            <MapLocationPicker
              initialLat={userLocation?.latitude || 30.0444}
              initialLng={userLocation?.longitude || 31.2357}
              onConfirm={({ lat, lng }) => {
                setUserLocation({ latitude: lat, longitude: lng, accuracy: 50 });
                setManualAddress(`GPS Location: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);
                setShowMapPicker(false);
                setShowLocationModal(false);
                showSuccess('Location set from map.');
              }}
              onCancel={() => setShowMapPicker(false)}
              height={420}
            />
          </div>
        </div>
      )}

      

      {/* Equipment Rental Modal */}
      {showRentalModal && (
        <div style={{ position: 'fixed', top: '10px', right: '10px', background: 'red', color: 'white', padding: '10px', zIndex: 9999 }}>
          Modal should be visible! Equipment: {selectedEquipment?.name}
        </div>
      )}
      {showRentalModal && selectedEquipment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="text-3xl">{selectedEquipment.icon}</div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">{selectedEquipment.name}</h2>
                    <p className="text-gray-600">{selectedEquipment.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowRentalModal(false);
                    setSelectedEquipment(null);
                    setSelectedDuration(null);
                    setRentalStartDate('');
                  }}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Duration Selection */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Rental Duration</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {rentalDurations.map((duration) => {
                    const price = equipmentPricing[selectedEquipment.id]?.[duration.id];
                    return (
                      <div
                        key={duration.id}
                        onClick={() => setSelectedDuration(duration)}
                        className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 text-center ${
                          selectedDuration?.id === duration.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">📅</div>
                        <h3 className="font-semibold text-gray-900 mb-1">{duration.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{duration.days} days</p>
                        {price && (
                          <div className="bg-green-50 rounded-lg p-2 mb-2">
                            <p className="text-lg font-bold text-green-600">EGP {price}</p>
                            <p className="text-xs text-green-600">per {duration.name.toLowerCase()}</p>
                          </div>
                        )}
                        {selectedDuration?.id === duration.id && (
                          <div className="text-blue-500 text-2xl">✓</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Start Date Selection */}
              {selectedDuration && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Start Date</h3>
                  <input
                    type="date"
                    value={rentalStartDate}
                    onChange={(e) => setRentalStartDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    Select the date you want to start the rental period
                  </p>
                </div>
              )}

              {/* Summary and Action */}
              {selectedDuration && rentalStartDate && (
                <div className="bg-gray-50 rounded-xl p-4 mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Rental Summary</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Equipment:</span>
                      <span className="font-medium">{selectedEquipment.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Duration:</span>
                      <span className="font-medium">{selectedDuration.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Start Date:</span>
                      <span className="font-medium">{new Date(rentalStartDate).toLocaleDateString('en-GB')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Cost:</span>
                      <span className="font-bold text-green-600">
                        EGP {equipmentPricing[selectedEquipment.id]?.[selectedDuration.id]}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setShowRentalModal(false);
                    setSelectedEquipment(null);
                    setSelectedDuration(null);
                    setRentalStartDate('');
                  }}
                  className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRentNow}
                  disabled={!selectedDuration || !rentalStartDate}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-green-500 text-white py-3 rounded-lg hover:from-blue-700 hover:to-green-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <span>Rent Now via WhatsApp</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Available Slots Modal */}
      {suggestionModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-yellow-600" />
              </div>
              
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                Doctor Not Available
              </h3>
              
              <p className="text-gray-600 mb-4">
                <strong>{suggestionModal.doctor?.name}</strong> is not available on{' '}
                {new Date(suggestionModal.currentDate).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'long', 
                  day: 'numeric' 
                })} at {suggestionModal.currentTime}.
              </p>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-blue-900 mb-2">💡 Available Time Slots</h4>
                <p className="text-blue-800 text-sm">
                  Choose your preferred time slot from the available options below:
                </p>
              </div>
            </div>
            
            {/* Available Slots Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 max-h-60 overflow-y-auto">
              {suggestionModal.availableSlots.map((slot, index) => (
                <button
                  key={index}
                  onClick={() => {
                    setSelectedDate(slot.date);
                    setSelectedTime(slot.time);
                    setSelectedDoctor(suggestionModal.doctor);
                    setSuggestionModal({ 
                      show: false, 
                      doctor: null, 
                      currentDate: null, 
                      currentTime: null, 
                      suggestedSlot: null,
                      availableSlots: []
                    });
                    showSuccess(`Appointment scheduled for ${slot.dayOfWeek}, ${new Date(slot.date).toLocaleDateString('en-US', { 
                      month: 'long', 
                      day: 'numeric' 
                    })} at ${slot.label}!`);
                  }}
                  className="text-left p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-gray-900">
                        {slot.isToday ? 'Today' : slot.daysFromNow === 1 ? 'Tomorrow' : `${slot.daysFromNow} days`}
                      </div>
                      <div className="text-sm text-gray-600">{slot.dayOfWeek}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold text-blue-600">{slot.label}</div>
                      <div className="text-xs text-gray-500">
                        {new Date(slot.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            <div className="flex space-x-3">
              <button
                onClick={() => setSuggestionModal({ 
                  show: false, 
                  doctor: null, 
                  currentDate: null, 
                  currentTime: null, 
                  suggestedSlot: null,
                  availableSlots: []
                })}
                className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorSelection;
