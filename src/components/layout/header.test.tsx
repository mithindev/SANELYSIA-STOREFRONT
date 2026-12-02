import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Header } from './header';

describe('Header component', () => {
  it('renders the SAN ELYSIA brand logo and animated butterfly mark', async () => {
    render(<Header />);
    const homeLink = screen.getByRole('link', { name: 'SAN ELYSIA — Home' });
    expect(homeLink).toBeInTheDocument();

    const logo = screen.getByAltText('SAN ELYSIA') as HTMLImageElement;
    expect(logo).toBeInTheDocument();
    expect(logo.getAttribute('src')).toContain('logo.png');

    const butterfly = screen.getByTestId('brand-butterfly');
    expect(butterfly).toBeInTheDocument();
    await waitFor(() => {
      const flightLayer = butterfly.firstElementChild as HTMLElement | null;
      expect(flightLayer).not.toBeNull();
      expect(flightLayer?.style.opacity).toBe('1');
    });
  });

  it('renders all primary desktop navigation links', () => {
    render(<Header />);
    expect(screen.getByRole('link', { name: 'SHOP' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'THE FORMULA' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'SKIN JOURNAL' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'OUR STORY' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'OUR PHILOSOPHY' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'FIND YOUR RITUAL' })).toBeInTheDocument();
  });

  it('toggles mobile drawer navigation on hamburger click', async () => {
    render(<Header />);
    const toggleBtn = screen.getByLabelText('Open Menu');
    expect(toggleBtn).toBeInTheDocument();

    fireEvent.click(toggleBtn);
    expect(screen.getByLabelText('Close Menu')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Navigation Menu' })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Close Menu'));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: 'Navigation Menu' })).not.toBeInTheDocument();
    });
  });
});
