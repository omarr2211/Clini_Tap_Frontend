import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { Wallet, Gift, Settings, Menu, X, CheckCircle, Clock } from 'lucide-react';
import { getUserWalletDirect, topUpWallet } from '../api/wallet.js';
import { getUserPromoCodes, claimPromoCode } from '../api/promoCode';
import { useTranslation } from 'react-i18next';

const MiniSidebar = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('wallet');
  const [walletData, setWalletData] = useState({ balance: 0, transactions: [] });
  const [topUpAmount, setTopUpAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [promoCodes, setPromoCodes] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Load wallet data and promotions when component mounts
  useEffect(() => {
    if (user) {
      loadWalletData();
      loadPromoCodes();
    }
  }, [user]);

  // Listen for wallet data updates
  useEffect(() => {
    const handleWalletUpdate = () => {
      if (user && user._id) {
        loadWalletData();
      }
    };

    window.addEventListener('walletDataUpdated', handleWalletUpdate);
    return () => {
      window.removeEventListener('walletDataUpdated', handleWalletUpdate);
    };
  }, [user]);

  const loadWalletData = async () => {
    try {

      const response = await getUserWalletDirect(user._id);
      
      setWalletData(response.data);
    } catch (error) {
      console.error('❌ Error loading wallet data:', error);
      // Set default data if API fails
      setWalletData({ balance: 0, transactions: [] });
    }
  };

  const loadPromoCodes = async () => {
    console.log('🔍 MiniSidebar: Loading promo codes for user:', user?._id);
    if (!user?._id) {
      console.log('🔍 MiniSidebar: No user ID available');
      return;
    }
    
    setLoadingPromos(true);
    try {
      console.log('🔍 MiniSidebar: Calling getUserPromoCodes API...');
      const response = await getUserPromoCodes(user._id);
      console.log('🔍 MiniSidebar: API Response:', response);
      
      const availablePromos = response.promoCodes?.filter(promo => 
        promo.status === 'pending' || promo.status === 'active'
      ) || [];
      console.log('🔍 MiniSidebar: Available promos:', availablePromos);
      
      setPromoCodes(availablePromos);
    } catch (error) {
      console.error('❌ MiniSidebar: Error loading promo codes:', error);
      setPromoCodes([]);
    } finally {
      setLoadingPromos(false);
    }
  };

  const handleTopUp = async () => {
    if (!topUpAmount || topUpAmount <= 0) return;
    
    setIsLoading(true);
    try {
      await topUpWallet(parseFloat(topUpAmount));
      setTopUpAmount('');
      await loadWalletData(); // Refresh wallet data
      alert(t('walletToppedUpSuccessfully'));
    } catch (error) {
      alert(t('failedToTopUpWallet'));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabs = [
    { id: 'wallet', name: t('wallet'), icon: Wallet },
    { id: 'promotions', name: t('promotions'), icon: Gift }
  ];

  const renderContent = () => {
    switch (activeTab) {
             case 'wallet':
         return (
           <div className="p-6">
             <h3 className="text-xl font-bold text-gray-800 mb-6">{t('wallet')}</h3>
             
             {/* Balance Card with Gradient */}
             <div className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-6 rounded-2xl mb-6 shadow-lg">
               <div className="flex items-center justify-between mb-2">
                 <p className="text-sm font-medium opacity-90">{t('availableBalance')}</p>
                 <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                   <Wallet className="w-4 h-4" />
                 </div>
               </div>
                               <p className="text-3xl font-bold">EGP {walletData.balance.toFixed(2)}</p>
                <p className="text-xs opacity-75 mt-1">{t('egyptianPound')}</p>
             </div>
             
             {/* Quick Actions */}
             <div className="grid grid-cols-2 gap-3 mb-6">
               <button
                 onClick={() => setActiveTab('wallet-topup')}
                 className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-3 rounded-xl text-sm font-medium hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 shadow-md"
               >
                 {t('addMoney')}
               </button>
               <button
                 onClick={() => setActiveTab('payment-methods')}
                 className="bg-gradient-to-r from-[#135052] to-[#ACC7C1] text-white p-3 rounded-xl text-sm font-medium hover:from-[#0f3d42] hover:to-[#9bb3ad] transition-all duration-200 shadow-md"
               >
                 {t('paymentMethods')}
               </button>
             </div>
             
             {/* Recent Transactions */}
             <div className="space-y-3">
               <div className="flex items-center justify-between">
                 <h4 className="font-semibold text-gray-800">{t('recentTransactions')}</h4>
                 <span className="text-xs text-gray-500">{walletData.transactions.length} {t('total')}</span>
               </div>
               
               {walletData.transactions.length > 0 ? (
                 walletData.transactions.slice(0, 3).map((transaction, index) => (
                   <div key={index} className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200">
                     <div className="flex items-center justify-between mb-2">
                       <div className="flex items-center space-x-3">
                         <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                           transaction.amount > 0 
                             ? 'bg-green-100 text-green-600' 
                             : 'bg-red-100 text-red-600'
                         }`}>
                           {transaction.amount > 0 ? (
                             <span className="text-xs font-bold">+</span>
                           ) : (
                             <span className="text-xs font-bold">-</span>
                           )}
                         </div>
                         <div>
                           <p className="text-sm font-medium text-gray-800">{transaction.description}</p>
                           <p className="text-xs text-gray-500">{new Date(transaction.createdAt).toLocaleDateString()}</p>
                         </div>
                       </div>
                                               <span className={`font-bold text-sm ${
                          transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.amount > 0 ? '+' : ''}EGP {transaction.amount.toFixed(2)}
                        </span>
                     </div>
                   </div>
                 ))
               ) : (
                 <div className="text-center py-8">
                   <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                     <Wallet className="w-6 h-6 text-gray-400" />
                   </div>
                   <p className="text-sm text-gray-500">{t('noTransactionsYet')}</p>
                   <p className="text-xs text-gray-400">{t('transactionHistoryWillAppear')}</p>
                 </div>
               )}
             </div>
           </div>
         );
             case 'promotions':
         return (
           <div className="p-6">
             <div className="flex items-center justify-between mb-6">
               <h3 className="text-xl font-bold text-gray-800">{t('promotions')}</h3>
               <button
                 onClick={loadPromoCodes}
                 className="text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600"
               >
                 {t('debugReload')}
               </button>
             </div>
             
             {loadingPromos ? (
               <div className="text-center py-8">
                 <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                 <p className="text-sm text-gray-500">{t('loadingPromotions')}</p>
               </div>
             ) : promoCodes.length > 0 ? (
               <div className="space-y-4">
                 {promoCodes.map((promo) => (
                   <div
                     key={promo._id}
                     className={`p-4 rounded-xl shadow-md transition-all duration-200 ${
                       promo.status === 'pending'
                         ? 'bg-gradient-to-r from-yellow-500 to-orange-500 text-white'
                         : 'bg-gradient-to-r from-blue-600 to-green-500 text-white'
                     }`}
                   >
                     <div className="flex items-center justify-between mb-3">
                       <div className="flex items-center space-x-2">
                         <Gift className="w-5 h-5" />
                         <span className={`text-xs px-2 py-1 rounded-full ${
                           promo.status === 'pending'
                             ? 'bg-yellow-200 text-yellow-800'
                             : 'bg-green-200 text-green-800'
                         }`}>
                           {promo.status === 'pending' ? t('pending') : t('active')}
                         </span>
                       </div>
                       {promo.status === 'pending' ? (
                         <Clock className="w-4 h-4 opacity-75" />
                       ) : (
                         <CheckCircle className="w-4 h-4 opacity-75" />
                       )}
                     </div>
                     
                     <div className="mb-3">
                       <h5 className="font-semibold text-lg mb-1">
                         {promo.discountType === 'percentage' 
                           ? `${promo.discountPercentage}% OFF`
                           : `EGP ${promo.amount} OFF`
                         }
                       </h5>
                       <p className="text-sm opacity-90">{promo.reason}</p>
                     </div>
                     
                     <div className="flex items-center justify-between">
                       <div className="text-xs opacity-75">
                         {t('expires')} {new Date(promo.expiresAt).toLocaleDateString()}
                       </div>
                       {promo.status === 'pending' && (
                         <button
                           onClick={async () => {
                             try {
                               await claimPromoCode(promo._id);
                               // Update the promo status locally
                               setPromoCodes(prev => prev.map(p => 
                                 p._id === promo._id ? { ...p, status: 'active' } : p
                               ));
                               alert(t('promotionClaimedSuccessfully'));
                             } catch (error) {
                               console.error('Error claiming promotion:', error);
                               alert(t('failedToClaimPromotion'));
                             }
                           }}
                           className="bg-white bg-opacity-20 hover:bg-opacity-30 px-3 py-1 rounded-lg text-xs font-medium transition-all duration-200"
                         >
                           {t('claimNow')}
                         </button>
                       )}
                     </div>
                   </div>
                 ))}
               </div>
             ) : (
               <div className="text-center py-8">
                 <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                   <Gift className="w-8 h-8 text-gray-400" />
                 </div>
                 <h4 className="text-lg font-semibold text-gray-800 mb-2">{t('noPromotionsAvailable')}</h4>
                 <p className="text-sm text-gray-500">{t('noPromoCodesAtMoment')}</p>
                 <p className="text-xs text-gray-400 mt-1">{t('checkBackLater')}</p>
               </div>
             )}
             
             {/* Promotion Info */}
             <div className="mt-6 p-4 bg-gray-50 rounded-xl">
               <h5 className="font-semibold text-gray-800 mb-2">{t('howToUsePromotions')}</h5>
               <ul className="text-sm text-gray-600 space-y-1">
                 <li>{t('claimPendingPromotions')}</li>
                 <li>{t('useActivePromotions')}</li>
                 <li>{t('onePromotionPerBooking')}</li>
                 <li>{t('cannotBeCombined')}</li>
               </ul>
             </div>
           </div>
         );
             case 'settings':
         return (
           <div className="p-6">
             <h3 className="text-xl font-bold text-gray-800 mb-6">Settings</h3>
             <div className="space-y-4">
               <button
                 onClick={() => setActiveTab('payment-methods')}
                 className="w-full p-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-xl hover:from-blue-600 hover:to-indigo-700 transition-all duration-200 shadow-md"
               >
                 <div className="flex items-center justify-center">
                   <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                   </svg>
                   <span className="font-medium">Add Payment Method</span>
                 </div>
               </button>
               <button
                 onClick={handleLogout}
                 className="w-full p-4 bg-gradient-to-r from-red-500 to-pink-600 text-white rounded-xl hover:from-red-600 hover:to-pink-700 transition-all duration-200 shadow-md"
               >
                 <div className="flex items-center justify-center">
                   <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                   </svg>
                   <span className="font-medium">Logout</span>
                 </div>
               </button>
             </div>
           </div>
         );
       case 'payment-methods':
         return (
           <div className="p-6">
             <div className="flex items-center mb-6">
               <button
                 onClick={() => setActiveTab('wallet')}
                 className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
               >
                 <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                 </svg>
               </button>
               <h3 className="text-xl font-bold text-gray-800">Payment Methods</h3>
             </div>
             
             <div className="space-y-4">
               <button
                 onClick={() => setActiveTab('add-card')}
                 className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-center"
               >
                 <div className="flex flex-col items-center">
                   <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                     <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                     </svg>
                   </div>
                   <span className="font-medium text-gray-800">Add New Card</span>
                   <span className="text-sm text-gray-500">Visa, Mastercard, Amex</span>
                 </div>
               </button>
               
               <button
                 onClick={() => setActiveTab('wallet-topup')}
                 className="w-full p-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-md"
               >
                 <div className="flex items-center justify-center">
                   <Wallet className="w-5 h-5 mr-2" />
                   <span className="font-medium">Top Up Wallet</span>
                 </div>
               </button>
             </div>
           </div>
         );
       case 'add-card':
         return (
           <div className="p-6">
             <div className="flex items-center mb-6">
               <button
                 onClick={() => setActiveTab('payment-methods')}
                 className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
               >
                 <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                 </svg>
               </button>
               <h3 className="text-xl font-bold text-gray-800">Add New Card</h3>
             </div>
             
             <div className="space-y-4">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">Card Number</label>
                 <input
                   type="text"
                   placeholder="1234 5678 9012 3456"
                   className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                 />
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">Expiry Date</label>
                   <input
                     type="text"
                     placeholder="MM/YY"
                     className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                   />
                 </div>
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                   <input
                     type="text"
                     placeholder="123"
                     className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                   />
                 </div>
               </div>
               
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">Cardholder Name</label>
                 <input
                   type="text"
                   placeholder="John Doe"
                   className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                 />
               </div>
               
               <button
                 onClick={() => setActiveTab('payment-methods')}
                 className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-200 font-medium shadow-md"
               >
                 Add Card
               </button>
               
               <button
                 onClick={() => setActiveTab('payment-methods')}
                 className="w-full py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
               >
                 Cancel
               </button>
             </div>
           </div>
         );
       case 'wallet-topup':
         return (
           <div className="p-6">
             <div className="flex items-center mb-6">
               <button
                 onClick={() => setActiveTab('wallet')}
                 className="mr-3 p-2 hover:bg-gray-100 rounded-lg transition-colors"
               >
                 <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                 </svg>
               </button>
               <h3 className="text-xl font-bold text-gray-800">Top Up Wallet</h3>
             </div>
             
             <div className="space-y-6">
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-2">Amount to Add</label>
                 <div className="relative">
                                       <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">EGP</span>
                   <input
                     type="number"
                     placeholder="0.00"
                     value={topUpAmount}
                     onChange={(e) => setTopUpAmount(e.target.value)}
                     className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                   />
                 </div>
               </div>
               
               {/* Quick Amount Buttons */}
               <div>
                 <label className="block text-sm font-medium text-gray-700 mb-3">Quick Amount</label>
                 <div className="grid grid-cols-3 gap-2">
                   {[10, 25, 50, 100, 200, 500].map((amount) => (
                                           <button
                        key={amount}
                        onClick={() => setTopUpAmount(amount.toString())}
                        className="p-3 border border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all duration-200 text-sm font-medium"
                      >
                        EGP {amount}
                      </button>
                   ))}
                 </div>
               </div>
               
               <button
                 onClick={handleTopUp}
                 disabled={isLoading || !topUpAmount}
                 className={`w-full py-3 rounded-xl text-white font-medium transition-all duration-200 ${
                   isLoading || !topUpAmount 
                     ? 'bg-gray-400 cursor-not-allowed' 
                     : 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg hover:shadow-xl'
                 }`}
               >
                 {isLoading ? (
                   <div className="flex items-center justify-center">
                     <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                     Processing...
                   </div>
                 ) : (
                                       `Add EGP ${topUpAmount || '0'} to Wallet`
                 )}
               </button>
               
               <button
                 onClick={() => setActiveTab('wallet')}
                 className="w-full py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors font-medium"
               >
                 Cancel
               </button>
             </div>
           </div>
         );
      default:
        return null;
    }
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={toggleSidebar}
        className="fixed top-4 left-20 z-40 lg:hidden bg-white p-2 rounded-lg shadow-lg border border-gray-200 hover:bg-gray-50 transition-colors"
      >
        <Menu className="h-5 w-5 text-gray-600" />
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

             {/* Sidebar */}
       <div className={`fixed top-0 left-0 h-full w-64 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
         isOpen ? 'translate-x-0' : '-translate-x-full'
       } lg:translate-x-0 lg:relative lg:z-auto lg:ml-0`}>
        <div className="flex flex-col h-full">
                     {/* Header */}
           <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
             <div>
                               <h2 className="text-xl font-bold text-gray-800">{t('websiteName')}</h2>
               <p className="text-sm text-gray-600">Welcome, {user?.name}</p>
             </div>
             <button
               onClick={toggleSidebar}
               className="lg:hidden p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all duration-200"
             >
               <X className="h-5 w-5 text-gray-600" />
             </button>
           </div>

                     {/* Tabs */}
           <div className="flex border-b border-gray-200 bg-white">
             {tabs.map((tab) => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)}
                 className={`flex-1 flex flex-col items-center py-4 px-2 transition-all duration-200 ${
                   activeTab === tab.id
                     ? 'bg-gradient-to-b from-[#ACC7C1]/20 to-white border-b-2 border-[#135052] shadow-sm'
                     : 'hover:bg-gray-50'
                 }`}
               >
                 <tab.icon className={`h-6 w-6 mb-2 ${activeTab === tab.id ? 'text-[#135052]' : 'text-gray-400'}`} />
                 <span className={`text-sm font-medium ${activeTab === tab.id ? 'text-[#135052]' : 'text-gray-500'}`}>
                   {tab.name}
                 </span>
               </button>
             ))}
           </div>

                     {/* Content */}
           <div className="flex-1 overflow-y-auto bg-gray-50">
             {renderContent()}
           </div>
        </div>
      </div>
    </>
  );
};

export default MiniSidebar;
