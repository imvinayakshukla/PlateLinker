import React, { useState, useContext, useEffect } from 'react';
import orderContext from "../context/Order/orderContext";
import { useLocation, useNavigate } from 'react-router-dom';
import ResOrderCard from './ResOrderCard';

// Inclusive day-range filter over orders keyed by their `date` field.
// Orders without a usable date are always kept.
export function filterOrdersByDateRange(orders, start, end) {
  if (!Array.isArray(orders)) return [];
  if (!start && !end) return orders;

  return orders.filter((ord) => {
    if (!ord || !ord.date) return true;
    const d = new Date(ord.date);
    if (isNaN(d.getTime())) return true; // keep undated/unparseable orders visible

    if (start) {
      const s = new Date(start);
      s.setHours(0, 0, 0, 0);
      if (d < s) return false;
    }
    if (end) {
      const e = new Date(end);
      e.setHours(23, 59, 59, 999);
      if (d > e) return false;
    }
    return true;
  });
}

export default function ResOrder() {
    const location = useLocation();
    const navigate=useNavigate()
    const context = useContext(orderContext);
    
    const { order, getOrderByres,getOrder } = context;
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
  
    useEffect(() => {
      
      const email = localStorage.getItem('email');
      if ( localStorage.getItem('restroAuthToken')) {
        getOrderByres(email);
      } else {
        
        navigate('/login');
      }
    }, [])
  
    const filteredOrders = filterOrdersByDateRange(order, startDate, endDate);
  
    return (
        <>
          <h1 className='text-4xl font-bold text-center mt-20 ' >Received Orders</h1>
          <hr className='ml-[41%] w-60 bg-green-600 h-[2px]' />
          <div className="flex flex-wrap items-end justify-center gap-4 mt-6 px-4">
            <label className="flex flex-col text-sm font-medium text-gray-700">
              Start date
              <input
                type="date"
                aria-label="Start date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 rounded-md border-0 py-1.5 px-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-gray-700">
              End date
              <input
                type="date"
                aria-label="End date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 rounded-md border-0 py-1.5 px-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm"
              />
            </label>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => { setStartDate(''); setEndDate(''); }}
                className="rounded-md border border-blue-500 text-blue-700 font-semibold py-2 px-4 hover:bg-blue-500 hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>
          <h2 className="text-2xl font-bold text-center mt-10">Donation History</h2>
         {Array.isArray(filteredOrders) && filteredOrders.length > 0 ? (
          filteredOrders.map((ord) => {
            return (
                <ResOrderCard key={ord._id} order_detail={ord} />
          
            );
          })
        ) : ( 
          <p>No donation history available</p>
        )}
        </>
        
    );
}
