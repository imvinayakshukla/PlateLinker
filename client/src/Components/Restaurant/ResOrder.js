import React, { useState, useContext, useEffect } from 'react';
import orderContext from "../context/Order/orderContext";
import { useNavigate } from 'react-router-dom';
import ResOrderCard from './ResOrderCard';

// Date inputs represent local calendar days, just like the dates shown on the cards.
export function filterOrdersByDateRange(orders, start, end) {
  if (!Array.isArray(orders)) return [];
  if (!start && !end) return orders;

  const first = start ? Date.parse(start + 'T00:00:00') : -Infinity;
  const last = end ? Date.parse(end + 'T23:59:59.999') : Infinity;
  return orders.filter((order) => {
    const timestamp = Date.parse(order?.date);
    return timestamp >= first && timestamp <= last;
  });
}

export default function ResOrder() {
    const navigate=useNavigate()
    const context = useContext(orderContext);

    const { order, getOrderByres } = context;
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
          {startDate && endDate && startDate > endDate ? (
            <p role="alert">End date must be on or after start date.</p>
          ) : filteredOrders.length ? (
            filteredOrders.map((ord) => (
              <ResOrderCard key={ord._id} order_detail={ord} />
            ))
          ) : (
            <p>No donation history available</p>
          )}
        </>
    );
}
