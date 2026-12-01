import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HeroSection } from './hero-section';

describe('HeroSection component', () => {
  it('renders the editorial headline and italic highlight', () => {
    render(<HeroSection />);
    expect(screen.getByText(/Feel balanced./i)).toBeInTheDocument();
    expect(screen.getByText(/naturally./i)).toBeInTheDocument();
  });

  it('renders the hero skincare eyebrow', () => {
    render(<HeroSection />);
    expect(
      screen.getByText(/HONEST SKINCARE\. MADE FOR DAILY USE\./i)
    ).toBeInTheDocument();
  });

  it('renders both primary and secondary call-to-action buttons', () => {
    render(<HeroSection />);
    expect(
      screen.getByRole('button', { name: /EXPLORE THE COLLECTION/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /TAKE THE SKIN QUIZ/i })
    ).toBeInTheDocument();
  });

  it('renders the 3-item benefit row', () => {
    render(<HeroSection />);
    expect(screen.getByText(/SERUMS & NIGHT CARE/i)).toBeInTheDocument();
    expect(screen.getByText(/TONE CLARITY/i)).toBeInTheDocument();
    expect(screen.getByText(/FULL INCI/i)).toBeInTheDocument();
  });

  it('renders the simple hero collection image and rotating editorial seal', () => {
    render(<HeroSection />);
    expect(
      screen.getByAltText(/SAN ELYSIA four-serum collection/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/REAL INGREDIENTS/i)).toBeInTheDocument();
    expect(screen.getByText(/REAL RESULTS/i)).toBeInTheDocument();
  });

  // Skipped while HeroInteractiveStage is temporarily commented out
  it.skip('renders the editorial ritual card and bottom indicator', () => {
    render(<HeroSection />);
    expect(screen.getByText('01 — THE EVERYDAY RITUAL')).toBeInTheDocument();
    expect(screen.getByText('Four precision formulas.')).toBeInTheDocument();
    expect(screen.getByText('A THOUGHTFUL APPROACH TO SKINCARE')).toBeInTheDocument();
  });

  it.skip('renders all 4 authentic serum bottles and supports continuous bottle-to-bottle transitions', async () => {
    render(<HeroSection />);

    const balancingBtn = screen.getByRole('button', {
      name: /Inspect ingredients for Balancing Serum/i,
    });
    const lumiBtn = screen.getByRole('button', {
      name: /Inspect ingredients for LumiVitaC/i,
    });
    const sepiwhiteBtn = screen.getByRole('button', {
      name: /Inspect ingredients for Sepiwhite Serum/i,
    });
    const clearToneBtn = screen.getByRole('button', {
      name: /Inspect ingredients for Clear Tone/i,
    });

    expect(balancingBtn).toBeInTheDocument();
    expect(lumiBtn).toBeInTheDocument();
    expect(sepiwhiteBtn).toBeInTheDocument();
    expect(clearToneBtn).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Inspect ingredients for Night Elixir/i })
    ).not.toBeInTheDocument();

    expect(clearToneBtn).toHaveAttribute('aria-pressed', 'false');

    // 1. Click Clear Tone -> unveils Clear Tone formula + verified pricing & 4 actives
    fireEvent.click(clearToneBtn);
    expect(clearToneBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('₹1,750')).toBeInTheDocument();
    expect(screen.getByText('Kojic Acid')).toBeInTheDocument();
    expect(screen.getByText('Azelaic Acid')).toBeInTheDocument();
    expect(screen.getByText('Licorice Extract')).toBeInTheDocument();
    expect(screen.getByText('Camellia Extract')).toBeInTheDocument();

    // Quick add-to-bag state updates cleanly
    const addBtn = screen.getByRole('button', { name: /Add to bag/i });
    fireEvent.click(addBtn);
    expect(screen.getByText('Added to bag')).toBeInTheDocument();

    // 2. Rapid switch directly to Sepiwhite Serum bottle while zoomed
    fireEvent.click(sepiwhiteBtn);
    await waitFor(() => {
      expect(sepiwhiteBtn).toHaveAttribute('aria-pressed', 'true');
      expect(clearToneBtn).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByText('₹1,850')).toBeInTheDocument();
      expect(screen.getByText('Sepiwhite™')).toBeInTheDocument();
      expect(screen.getByText('Pea & Quinoa')).toBeInTheDocument();
    });

    // 3. Switch via inline formula tab to LumiVitaC
    const lumiTab = screen.getByRole('tab', { name: 'LumiVitaC' });
    fireEvent.click(lumiTab);
    await waitFor(() => {
      expect(lumiBtn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('₹1,650')).toBeInTheDocument();
      expect(screen.getByText('Vitamin C')).toBeInTheDocument();
      expect(screen.getByText('Glutathione')).toBeInTheDocument();
    });

    // 4. Switch to Balancing Serum via bottle button, then close via Return to collection
    fireEvent.click(balancingBtn);
    await waitFor(() => {
      expect(balancingBtn).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByText('₹1,450')).toBeInTheDocument();
      expect(screen.getByText('Zinc PCA')).toBeInTheDocument();
      expect(screen.getByText('Aloe & Cucumber')).toBeInTheDocument();
    });

    const closeBtn = screen.getByRole('button', { name: /Close ingredient view/i });
    fireEvent.click(closeBtn);
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /Close ingredient view/i })
      ).not.toBeInTheDocument();
    });
    expect(balancingBtn).toHaveAttribute('aria-pressed', 'false');

    // 5. Escape collapses active selection
    fireEvent.click(lumiBtn);
    expect(lumiBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: /Close ingredient view/i })
      ).not.toBeInTheDocument();
    });
    expect(lumiBtn).toHaveAttribute('aria-pressed', 'false');
  });

  it.skip('selects matching product spotlight when clicking a skin concern macro card', () => {
    render(<HeroSection />);

    const oilConcernBtn = screen.getByRole('button', {
      name: /Inspect formula for OIL CONTROL & PORES/i,
    });
    fireEvent.click(oilConcernBtn);

    expect(oilConcernBtn).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: /Inspect ingredients for Balancing Serum/i })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Zinc PCA')).toBeInTheDocument();
    expect(screen.getByText('Salicylic Acid')).toBeInTheDocument();
  });
});
