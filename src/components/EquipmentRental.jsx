import React, { useState } from 'react';
import { Calendar, Clock, Package, CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const EquipmentRental = () => {
  const { t } = useTranslation();
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(null);

  const equipmentList = [
    {
      id: 1,
      name: 'Oxygen Generator 5 Liters',
      category: t('oxygenEquipment'),
      description: 'Portable oxygen concentrator for home use',
      icon: '🫁'
    },
    {
      id: 2,
      name: 'Oxygen Generator 10 Liters',
      category: t('oxygenEquipment'),
      description: 'High-flow oxygen concentrator for continuous use',
      icon: '🫁'
    },
    {
      id: 3,
      name: 'CPAP Machine',
      category: t('sleepEquipment'),
      description: 'Continuous Positive Airway Pressure machine for sleep apnea',
      icon: '😴'
    },
    {
      id: 4,
      name: 'CPAP Mask',
      category: t('sleepEquipment'),
      description: 'Comfortable mask for CPAP therapy',
      icon: '😴'
    },
    {
      id: 5,
      name: 'BiPAP Machine',
      category: t('sleepEquipment'),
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
      category: t('monitoringEquipment'),
      description: 'Multi-parameter patient monitoring system',
      icon: '📊'
    },
    {
      id: 11,
      name: 'Suction Machine Rental',
      category: t('medicalEquipment'),
      description: 'Portable suction device for medical procedures',
      icon: '💉'
    },
    {
      id: 12,
      name: 'Manual Bed Rental',
      category: t('hospitalBeds'),
      description: 'Manual adjustment hospital bed',
      icon: '🛏️'
    },
    {
      id: 13,
      name: 'Automatic Bed Rental',
      category: t('hospitalBeds'),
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
    { id: 'week', name: t('oneWeek'), days: 7, icon: '📅' },
    { id: '15days', name: t('fifteenDays'), days: 15, icon: '📅' },
    { id: 'month', name: t('thirtyDays'), days: 30, icon: '📅' }
  ];

  const categories = [...new Set(equipmentList.map(item => item.category))];

  const handleEquipmentSelect = (equipment) => {
    setSelectedEquipment(equipment);
  };

  const handleDurationSelect = (duration) => {
    setSelectedDuration(duration);
  };

  const handleRentNow = () => {
    if (selectedEquipment && selectedDuration) {
      const message = `Hello! I'm interested in renting ${selectedEquipment.name} for ${selectedDuration.name}. Please provide me with pricing and availability information.`;
      const whatsappUrl = `https://wa.me/201044225388?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('rentMedicalEquipment')}</h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            {t('rentMedicalEquipmentDescription')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Equipment Selection */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <Package className="w-5 h-5" />
                <span>{t('selectEquipment')}</span>
              </h2>
              
              {/* Category Filter */}
              <div className="mb-6">
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-blue-100 hover:text-blue-700 transition-colors text-sm font-medium"
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Equipment Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto">
                {equipmentList.map((equipment) => (
                  <div
                    key={equipment.id}
                    onClick={() => handleEquipmentSelect(equipment)}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 ${
                      selectedEquipment?.id === equipment.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="text-2xl">{equipment.icon}</div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 mb-1">{equipment.name}</h3>
                        <p className="text-sm text-gray-600 mb-2">{equipment.description}</p>
                        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                          {equipment.category}
                        </span>
                      </div>
                      {selectedEquipment?.id === equipment.id && (
                        <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rental Duration */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center space-x-2">
                <Clock className="w-5 h-5" />
                <span>Select Rental Duration</span>
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {rentalDurations.map((duration) => (
                  <div
                    key={duration.id}
                    onClick={() => handleDurationSelect(duration)}
                    className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:scale-105 text-center ${
                      selectedDuration?.id === duration.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-2">{duration.icon}</div>
                    <h3 className="font-semibold text-gray-900 mb-1">{duration.name}</h3>
                    <p className="text-sm text-gray-600">{duration.days} days</p>
                    {selectedDuration?.id === duration.id && (
                      <CheckCircle className="w-5 h-5 text-blue-500 mx-auto mt-2" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Rental Summary</h2>
              
              {selectedEquipment && selectedDuration ? (
                <div className="space-y-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Selected Equipment</h3>
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-xl">{selectedEquipment.icon}</span>
                      <span className="text-sm font-medium">{selectedEquipment.name}</span>
                    </div>
                    <p className="text-xs text-gray-600">{selectedEquipment.description}</p>
                  </div>
                  
                  <div className="bg-green-50 rounded-lg p-4">
                    <h3 className="font-semibold text-gray-900 mb-2">Rental Duration</h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-xl">📅</span>
                      <span className="text-sm font-medium">{selectedDuration.name}</span>
                    </div>
                    <p className="text-xs text-gray-600">{selectedDuration.days} days</p>
                  </div>
                  
                  <button
                    onClick={handleRentNow}
                    className="w-full bg-gradient-to-r from-blue-600 to-green-500 text-white py-3 rounded-lg hover:from-blue-700 hover:to-green-600 transition-all duration-200 flex items-center justify-center space-x-2 font-semibold"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Rent Now via WhatsApp</span>
                  </button>
                  
                  <p className="text-xs text-gray-500 text-center">
                    Contact us for pricing and availability
                  </p>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Select equipment and duration to proceed</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EquipmentRental;
