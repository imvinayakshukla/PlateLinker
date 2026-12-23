import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import Home from './Home';

jest.mock('lottie-react', () => () => <div />);
jest.mock('react-chatbot-kit', () => ({
  Chatbot: () => <div />,
  createChatBotMessage: (message) => message,
}));

describe('Home back-to-top control', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
    window.scrollTo = jest.fn();
  });

  it('appears after scrolling and returns focusable users to the page top', () => {
    render(<Home />);

    expect(screen.queryByRole('button', { name: /back to top/i })).not.toBeInTheDocument();

    Object.defineProperty(window, 'scrollY', { configurable: true, value: 400 });
    fireEvent.scroll(window);

    const button = screen.getByRole('button', { name: /back to top/i });
    expect(button).toBeVisible();
    button.focus();
    expect(button).toHaveFocus();
    fireEvent.click(button);

    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });
});
