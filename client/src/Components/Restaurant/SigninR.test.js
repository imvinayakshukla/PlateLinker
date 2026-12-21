import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SigninR from './SigninR';

jest.mock('./SignupR', () => () => null);

test('restaurant sign-in password toggle preserves value without submitting', () => {
  const close = jest.fn();
  render(
    <MemoryRouter>
      <SigninR close={close} />
    </MemoryRouter>
  );

  const password = screen.getByLabelText('Password');
  expect(password).toHaveAttribute('type', 'password');

  fireEvent.change(password, { target: { value: 'test-password' } });
  fireEvent.click(screen.getByRole('button', { name: 'Show password' }));

  expect(password).toHaveAttribute('type', 'text');
  expect(password).toHaveValue('test-password');
  expect(screen.getByRole('button', { name: 'Hide password' })).toHaveAttribute('type', 'button');
  expect(close).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
  expect(password).toHaveAttribute('type', 'password');
  expect(password).toHaveValue('test-password');
  expect(close).not.toHaveBeenCalled();
});
