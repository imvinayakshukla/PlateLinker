import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Signin from './SigninR';

jest.mock('./SignupR', () => () => null);

test('password visibility can be toggled without clearing its value or submitting', () => {
    const close = jest.fn();
    render(
        <MemoryRouter>
            <Signin close={close} />
        </MemoryRouter>
    );

    const password = screen.getByLabelText('Password');
    fireEvent.change(password, { target: { value: 'secret123' } });

    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveValue('secret123');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(password).toHaveAttribute('type', 'text');
    expect(password).toHaveValue('secret123');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(password).toHaveAttribute('type', 'password');
    expect(password).toHaveValue('secret123');
    expect(close).not.toHaveBeenCalled();
});
