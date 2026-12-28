import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Button, TextLink} from './button.tsx';

describe('Button', () => {
  it('renders an href as a primary link with the design classes', () => {
    render(
      <Button variant="primary" href="/start">
        Start
      </Button>
    );
    const link = screen.getByRole('link', {name: 'Start'});
    expect(link.getAttribute('href')).toBe('/start');
    expect(link.className.split(' ')).toEqual(['zm-btn', 'zm-btn--primary', 'zm-type-button']);
  });

  it('renders the secondary variant without the primary modifier', () => {
    render(<Button variant="secondary">Go</Button>);
    expect(screen.getByRole('button', {name: 'Go'}).className.split(' ')).toEqual(['zm-btn', 'zm-type-button']);
  });

  it('defaults to a secondary button of type button', () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole('button', {name: 'Go'});
    expect(button.tagName).toBe('BUTTON');
    expect(button.getAttribute('type')).toBe('button');
    expect(button.classList.contains('zm-btn--primary')).toBe(false);
  });

  it('passes type and onClick to the button', () => {
    const onClick = vi.fn();
    render(
      <Button type="submit" onClick={onClick}>
        Send
      </Button>
    );
    const button = screen.getByRole('button', {name: 'Send'});
    expect(button.getAttribute('type')).toBe('submit');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('passes rel and target to the link', () => {
    render(
      <Button href="/x" rel="noopener" target="_blank">
        Out
      </Button>
    );
    const link = screen.getByRole('link', {name: 'Out'});
    expect(link.getAttribute('rel')).toBe('noopener');
    expect(link.getAttribute('target')).toBe('_blank');
  });

  it('renders href with disabled as an aria-disabled span without link or href', () => {
    const {container} = render(
      <Button href="/start" disabled>
        Start
      </Button>
    );
    expect(screen.queryByRole('link')).toBeNull();
    const span = container.querySelector('span.zm-btn');
    expect(span).not.toBeNull();
    expect(span?.getAttribute('aria-disabled')).toBe('true');
    expect(span?.hasAttribute('href')).toBe(false);
    expect(span?.textContent).toBe('Start');
    expect(container.querySelector('a')).toBeNull();
  });

  it('renders a disabled button with disabled and aria-disabled', () => {
    render(<Button disabled>Off</Button>);
    const button = screen.getByRole('button', {name: 'Off'}) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    expect(button.getAttribute('aria-disabled')).toBe('true');
  });

  it('does not fire onClick on a disabled button', () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Off
      </Button>
    );
    fireEvent.click(screen.getByRole('button', {name: 'Off'}));
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('TextLink', () => {
  it('renders an anchor with the link classes', () => {
    render(<TextLink href="/more">More</TextLink>);
    const link = screen.getByRole('link', {name: 'More'});
    expect(link.getAttribute('href')).toBe('/more');
    expect(link.className.split(' ')).toEqual(['zm-link', 'zm-type-button']);
  });

  it('passes anchor attributes through', () => {
    render(
      <TextLink href="/more" target="_blank" rel="noopener">
        More
      </TextLink>
    );
    const link = screen.getByRole('link', {name: 'More'});
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener');
  });
});
