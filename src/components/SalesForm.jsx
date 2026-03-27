// import React, { useState, useEffect } from 'react';
// import { salesAPI, stockAPI } from '../services/api';
// import toast from 'react-hot-toast';

// const SalesForm = ({ onSaleComplete }) => {
//   const [formData, setFormData] = useState({
//     fuelType: 'petrol',
//     pumpNumber: 1,
//     openingMeter: '',
//     closingMeter: '',
//     cashAmount: '',
//     upiAmount: ''
//   });
//   const [fuelPrices, setFuelPrices] = useState({ petrol: 0, diesel: 0 });
//   const [loading, setLoading] = useState(false);
//   const [calculated, setCalculated] = useState({
//     liters: 0,
//     total: 0
//   });

//   useEffect(() => {
//     const fetchPrices = async () => {
//       try {
//         const response = await stockAPI.getAll();
//         const prices = {};
//         response.data.forEach(stock => {
//           prices[stock.fuelType] = stock.pricePerLiter;
//         });
//         setFuelPrices(prices);
//       } catch (error) {
//         console.error('Failed to fetch prices:', error);
//       }
//     };
//     fetchPrices();
//   }, []);

//   useEffect(() => {
//     const opening = parseFloat(formData.openingMeter) || 0;
//     const closing = parseFloat(formData.closingMeter) || 0;
//     const liters = closing > opening ? closing - opening : 0;
//     const price = fuelPrices[formData.fuelType] || 0;
    
//     setCalculated({
//       liters: liters,
//       total: liters * price
//     });
//   }, [formData.openingMeter, formData.closingMeter, formData.fuelType, fuelPrices]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     if (calculated.liters <= 0) {
//       toast.error('Closing meter must be greater than opening meter');
//       return;
//     }

//     const cash = parseFloat(formData.cashAmount) || 0;
//     const upi = parseFloat(formData.upiAmount) || 0;
//     const paymentTotal = cash + upi;

//     if (Math.abs(paymentTotal - calculated.total) > 1) {
//       toast.error(`Payment total (₹${paymentTotal}) doesn't match sale total (₹${calculated.total.toFixed(2)})`);
//       return;
//     }

//     setLoading(true);
//     try {
//       await salesAPI.create({
//         ...formData,
//         openingMeter: parseFloat(formData.openingMeter),
//         closingMeter: parseFloat(formData.closingMeter),
//         cashAmount: cash,
//         upiAmount: upi
//       });
      
//       toast.success('Sale recorded successfully!');
      
//       // Reset form
//       setFormData({
//         fuelType: formData.fuelType,
//         pumpNumber: formData.pumpNumber,
//         openingMeter: formData.closingMeter,
//         closingMeter: '',
//         cashAmount: '',
//         upiAmount: ''
//       });

//       if (onSaleComplete) onSaleComplete();
//     } catch (error) {
//       toast.error(error.response?.data?.message || 'Failed to record sale');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const setFullCash = () => {
//     setFormData(prev => ({
//       ...prev,
//       cashAmount: calculated.total.toFixed(2),
//       upiAmount: '0'
//     }));
//   };

//   const setFullUpi = () => {
//     setFormData(prev => ({
//       ...prev,
//       cashAmount: '0',
//       upiAmount: calculated.total.toFixed(2)
//     }));
//   };

//   return (
//     <div className="card">
//       <h3 className="text-lg font-semibold mb-4 flex items-center">
//         <span className="mr-2">📝</span>
//         New Sale Entry
//       </h3>

//       <form onSubmit={handleSubmit} className="space-y-4">
//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Fuel Type
//             </label>
//             <select
//               name="fuelType"
//               value={formData.fuelType}
//               onChange={handleChange}
//               className="input-field"
//             >
//               <option value="petrol">Petrol (₹{fuelPrices.petrol}/L)</option>
//               <option value="diesel">Diesel (₹{fuelPrices.diesel}/L)</option>
//             </select>
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Pump Number
//             </label>
//             <select
//               name="pumpNumber"
//               value={formData.pumpNumber}
//               onChange={handleChange}
//               className="input-field"
//             >
//               {[1, 2, 3, 4, 5, 6].map(num => (
//                 <option key={num} value={num}>Pump {num}</option>
//               ))}
//             </select>
//           </div>
//         </div>

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Opening Meter
//             </label>
//             <input
//               type="number"
//               name="openingMeter"
//               value={formData.openingMeter}
//               onChange={handleChange}
//               placeholder="Enter reading"
//               className="input-field"
//               step="0.01"
//               required
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Closing Meter
//             </label>
//             <input
//               type="number"
//               name="closingMeter"
//               value={formData.closingMeter}
//               onChange={handleChange}
//               placeholder="Enter reading"
//               className="input-field"
//               step="0.01"
//               required
//             />
//           </div>
//         </div>

//         {calculated.liters > 0 && (
//           <div className="bg-blue-50 p-4 rounded-lg">
//             <div className="flex justify-between text-sm">
//               <span>Liters Sold:</span>
//               <span className="font-semibold">{calculated.liters.toFixed(2)} L</span>
//             </div>
//             <div className="flex justify-between text-lg mt-2">
//               <span>Total Amount:</span>
//               <span className="font-bold text-primary-600">₹{calculated.total.toFixed(2)}</span>
//             </div>
//           </div>
//         )}

//         <div className="grid grid-cols-2 gap-4">
//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               Cash Amount (₹)
//             </label>
//             <input
//               type="number"
//               name="cashAmount"
//               value={formData.cashAmount}
//               onChange={handleChange}
//               placeholder="0.00"
//               className="input-field"
//               step="0.01"
//             />
//           </div>

//           <div>
//             <label className="block text-sm font-medium text-gray-700 mb-1">
//               UPI Amount (₹)
//             </label>
//             <input
//               type="number"
//               name="upiAmount"
//               value={formData.upiAmount}
//               onChange={handleChange}
//               placeholder="0.00"
//               className="input-field"
//               step="0.01"
//             />
//           </div>
//         </div>

//         <div className="flex gap-2">
//           <button
//             type="button"
//             onClick={setFullCash}
//             className="btn-secondary flex-1 text-sm"
//           >
//             💵 All Cash
//           </button>
//           <button
//             type="button"
//             onClick={setFullUpi}
//             className="btn-secondary flex-1 text-sm"
//           >
//             📱 All UPI
//           </button>
//         </div>

//         <button
//           type="submit"
//           disabled={loading || calculated.liters <= 0}
//           className="btn-primary w-full py-3"
//         >
//           {loading ? 'Recording...' : 'Record Sale'}
//         </button>
//       </form>
//     </div>
//   );
// };

// export default SalesForm;

import React, { useState, useEffect } from 'react';
import { salesAPI, stockAPI } from '../services/api';
import toast from 'react-hot-toast';

const SalesForm = ({ onSaleComplete }) => {
  const [formData, setFormData] = useState({
    fuelType: 'petrol',
    pumpNumber: 1,
    openingMeter: '',
    closingMeter: '',
    cashAmount: '',
    upiAmount: ''
  });

  const [fuelPrices, setFuelPrices] = useState({
    petrol: 0,
    diesel: 0
  });

  const [priceLoaded, setPriceLoaded] = useState(false);

  const [calculated, setCalculated] = useState({
    liters: 0,
    total: 0
  });

  const [loading, setLoading] = useState(false);

  // =============================
  // FETCH PRICES
  // =============================
  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await stockAPI.getAll();

        const prices = {};
        res.data.forEach(item => {
          prices[item.fuelType.toLowerCase()] = item.pricePerLiter;
        });

        setFuelPrices(prices);
        setPriceLoaded(true);

      } catch (err) {
        toast.error('Failed to load fuel prices');
      }
    };

    fetchPrices();
  }, []);

  // =============================
  // CALCULATION FIX (MAIN FIX)
  // =============================
  useEffect(() => {
    const opening = parseFloat(formData.openingMeter);
    const closing = parseFloat(formData.closingMeter);

    const price = Number(fuelPrices[formData.fuelType]);

    if (!priceLoaded || !price || isNaN(opening) || isNaN(closing)) {
      setCalculated({ liters: 0, total: 0 });
      return;
    }

    if (closing > opening) {
      const liters = closing - opening;
      const total = liters * price;

      setCalculated({
        liters,
        total
      });
    } else {
      setCalculated({
        liters: 0,
        total: 0
      });
    }

  }, [formData.openingMeter, formData.closingMeter, formData.fuelType, fuelPrices, priceLoaded]);

  // =============================
  // HANDLE INPUT
  // =============================
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // =============================
  // VALIDATION (BUTTON BLOCK FIX)
  // =============================
  const cash = parseFloat(formData.cashAmount) || 0;
  const upi = parseFloat(formData.upiAmount) || 0;
  const paymentTotal = cash + upi;

  const isPaymentMismatch =
    Math.abs(paymentTotal - calculated.total) > 1;

  const isInvalid =
    !formData.openingMeter ||
    !formData.closingMeter ||
    parseFloat(formData.closingMeter) <= parseFloat(formData.openingMeter) ||
    calculated.liters <= 0 ||
    calculated.total <= 0 ||
    !priceLoaded ||
    isPaymentMismatch;

  // =============================
  // SUBMIT
  // =============================
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isInvalid) {
      toast.error('Please fix errors before submitting');
      return;
    }

    setLoading(true);

    try {
      await salesAPI.create({
        fuelType: formData.fuelType,
        pumpNumber: Number(formData.pumpNumber),
        openingMeter: Number(formData.openingMeter),
        closingMeter: Number(formData.closingMeter),
        litersSold: calculated.liters,
        totalAmount: calculated.total,
        cashAmount: cash,
        upiAmount: upi
      });

      toast.success('Sale recorded successfully');

      // Reset smartly
      setFormData(prev => ({
        ...prev,
        openingMeter: formData.closingMeter,
        closingMeter: '',
        cashAmount: '',
        upiAmount: ''
      }));

      setCalculated({ liters: 0, total: 0 });

      onSaleComplete && onSaleComplete();

    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving sale');
    } finally {
      setLoading(false);
    }
  };

  // =============================
  // QUICK BUTTONS
  // =============================
  const setFullCash = () => {
    setFormData(prev => ({
      ...prev,
      cashAmount: calculated.total.toFixed(2),
      upiAmount: '0'
    }));
  };

  const setFullUpi = () => {
    setFormData(prev => ({
      ...prev,
      cashAmount: '0',
      upiAmount: calculated.total.toFixed(2)
    }));
  };

  // =============================
  // UI
  // =============================
  return (
    <div className="card">
      <h3 className="text-lg font-semibold mb-4">📝 New Sale Entry</h3>

      {!priceLoaded && (
        <p className="text-red-500">Loading fuel prices...</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Fuel + Pump */}
        <div className="grid grid-cols-2 gap-4">
          <select name="fuelType" value={formData.fuelType} onChange={handleChange} className="input-field">
            <option value="petrol">Petrol (₹{fuelPrices.petrol})</option>
            <option value="diesel">Diesel (₹{fuelPrices.diesel})</option>
          </select>

          <select name="pumpNumber" value={formData.pumpNumber} onChange={handleChange} className="input-field">
            {[1,2,3,4,5,6].map(n => <option key={n} value={n}>Pump {n}</option>)}
          </select>
        </div>

        {/* Meter */}
        <div className="grid grid-cols-2 gap-4">
          <input type="number" name="openingMeter" value={formData.openingMeter} onChange={handleChange} placeholder="Opening Meter" className="input-field" />
          <input type="number" name="closingMeter" value={formData.closingMeter} onChange={handleChange} placeholder="Closing Meter" className="input-field" />
        </div>

        {/* CALCULATION DISPLAY (FIXED) */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <p>Liters: <b>{calculated.liters.toFixed(2)} L</b></p>
          <p>Total: <b>₹{calculated.total.toFixed(2)}</b></p>
        </div>

        {/* Payment */}
        <div className="grid grid-cols-2 gap-4">
          <input type="number" name="cashAmount" value={formData.cashAmount} onChange={handleChange} placeholder="Cash" className="input-field" />
          <input type="number" name="upiAmount" value={formData.upiAmount} onChange={handleChange} placeholder="UPI" className="input-field" />
        </div>

        {/* Error Message */}
        {isPaymentMismatch && (
          <p className="text-red-500 text-sm">
            Payment must match total amount
          </p>
        )}

        {/* Quick Buttons */}
        <div className="flex gap-2">
          <button type="button" onClick={setFullCash} className="btn-secondary flex-1">All Cash</button>
          <button type="button" onClick={setFullUpi} className="btn-secondary flex-1">All UPI</button>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || isInvalid}
          className={`btn-primary w-full ${isInvalid ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Recording...' : 'Record Sale'}
        </button>

      </form>
    </div>
  );
};

export default SalesForm;