import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResOrder, { filterOrdersByDateRange } from './ResOrder';
import orderContext from '../context/Order/orderContext';

// Synthetic test data (no personal data)
const orders = [
  { _id: 'o1', date: '2023-10-01T08:00:00.000Z', Restro: 'Test Diner', totalPrice: 100, status: 'pending' },
  { _id: 'o2', date: '2023-10-06T12:00:00.000Z', Restro: 'Test Diner', totalPrice: 200, status: 'delivered' },
  { _id: 'o3', date: '2023-10-31T20:00:00.000Z', Restro: 'Test Diner', totalPrice: 300, status: 'pending' },
];

function renderResOrder(orderValue) {
  const getOrderByres = jest.fn();
  return render(
    <MemoryRouter>
      <orderContext.Provider
        value={{ order: orderValue, getOrderByres, getOrder: jest.fn() }}
      >
        <ResOrder />
      </orderContext.Provider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem('restroAuthToken', 'test-token');
  localStorage.setItem('email', 'test@example.invalid');
});

describe('filterOrdersByDateRange (inclusive boundaries)', () => {
  test('returns all orders when no filter is set', () => {
    expect(filterOrdersByDateRange(orders, '', '')).toHaveLength(3);
    expect(filterOrdersByDateRange(orders, null, null)).toEqual(orders);
  });

  test('start date is inclusive of the whole start day', () => {
    // o1 is at 08:00Z on the start day; must still be included.
    const result = filterOrdersByDateRange(orders, '2023-10-01', '');
    expect(result.map((o) => o._id)).toEqual(['o1', 'o2', 'o3']);
  });

  test('end date is inclusive of the whole end day', () => {
    // o3 is at 20:00 local-ish on the end day; must still be included.
    const result = filterOrdersByDateRange(orders, '', '2023-10-31');
    expect(result.map((o) => o._id)).toEqual(['o1', 'o2', 'o3']);
  });

  test('orders outside the range are excluded', () => {
    const result = filterOrdersByDateRange(orders, '2023-10-06', '2023-10-06');
    expect(result.map((o) => o._id)).toEqual(['o2']);
  });

  test('keeps orders with missing or unparseable dates visible', () => {
    const withUndated = [
      ...orders,
      { _id: 'o4', date: undefined },
      { _id: 'o5', date: 'not-a-date' },
    ];
    const result = filterOrdersByDateRange(withUndated, '2023-10-01', '2023-10-31');
    expect(result.map((o) => o._id).sort()).toEqual(['o1', 'o2', 'o3', 'o4', 'o5']);
  });

  test('returns an empty array for non-array input', () => {
    expect(filterOrdersByDateRange(undefined, '2023-10-01', '2023-10-31')).toEqual([]);
  });
});

describe('ResOrder view', () => {
  test('shows all orders as donation history when no filter is set', () => {
    renderResOrder(orders);
    expect(screen.getByText('Donation History')).toBeInTheDocument();
    expect(screen.getByText('o1')).toBeInTheDocument();
    expect(screen.getByText('o2')).toBeInTheDocument();
    expect(screen.getByText('o3')).toBeInTheDocument();
  });

  test('filters donation history inclusively via the date inputs', () => {
    renderResOrder(orders);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2023-10-06' } });
    expect(screen.queryByText('o1')).not.toBeInTheDocument();
    expect(screen.getByText('o2')).toBeInTheDocument();
    expect(screen.getByText('o3')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2023-10-06' } });
    expect(screen.queryByText('o1')).not.toBeInTheDocument();
    expect(screen.getByText('o2')).toBeInTheDocument();
    expect(screen.queryByText('o3')).not.toBeInTheDocument();
  });

  test('clear filters restores the full history', () => {
    renderResOrder(orders);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2023-10-31' } });
    expect(screen.queryByText('o1')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('Clear filters'));
    expect(screen.getByText('o1')).toBeInTheDocument();
    expect(screen.getByText('o3')).toBeInTheDocument();
  });

  test('shows the empty state when there are no orders', () => {
    renderResOrder([]);
    expect(screen.getByText('No donation history available')).toBeInTheDocument();
  });

  test('shows the empty state when the filter matches nothing', () => {
    renderResOrder(orders);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2024-01-01' } });
    expect(screen.getByText('No donation history available')).toBeInTheDocument();
  });
});