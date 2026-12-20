import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResOrder, { filterOrdersByDateRange } from './ResOrder';
import orderContext from '../context/Order/orderContext';

// Synthetic test data (no personal data)
const orders = [
  { _id: 'o1', date: '2023-10-01T00:00:00.000', Restro: 'Test Diner', totalPrice: 100, status: 'pending' },
  { _id: 'o2', date: '2023-10-06T12:00:00.000', Restro: 'Test Diner', totalPrice: 200, status: 'delivered' },
  { _id: 'o3', date: '2023-10-31T23:59:59.999', Restro: 'Test Diner', totalPrice: 300, status: 'pending' },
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
    const result = filterOrdersByDateRange(orders, '2023-10-01', '');
    expect(result.map((o) => o._id)).toEqual(['o1', 'o2', 'o3']);
  });

  test('end date is inclusive of the whole end day', () => {
    const result = filterOrdersByDateRange(orders, '', '2023-10-31');
    expect(result.map((o) => o._id)).toEqual(['o1', 'o2', 'o3']);
  });

  test('orders outside the range are excluded', () => {
    const result = filterOrdersByDateRange(orders, '2023-10-06', '2023-10-06');
    expect(result.map((o) => o._id)).toEqual(['o2']);
  });

  test('excludes undated orders only when filtering', () => {
    const withUndated = [
      ...orders,
      { _id: 'o4', date: undefined },
      { _id: 'o5', date: 'not-a-date' },
    ];
    expect(filterOrdersByDateRange(withUndated, '', '')).toHaveLength(5);
    const result = filterOrdersByDateRange(withUndated, '2023-10-01', '2023-10-31');
    expect(result.map((o) => o._id).sort()).toEqual(['o1', 'o2', 'o3']);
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

  test('reports reversed ranges', () => {
    renderResOrder(orders);
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2023-10-31' } });
    fireEvent.change(screen.getByLabelText('End date'), { target: { value: '2023-10-01' } });
    expect(screen.getByRole('alert')).toHaveTextContent('End date must be on or after start date.');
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