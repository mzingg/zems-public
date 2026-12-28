import {fireEvent, render, screen} from '@testing-library/react';
import {beforeEach, describe, expect, it} from 'vitest';
import {Stepper} from '@/app/stepper';
import type {Journey} from '@/docs-source/blocks';

const JOURNEY: Journey = {
  states: ['Idea', 'Backlog', 'Open'],
  gates: [
    {name: 'Jot Gate', checks: 'none', decision: 'none'},
    {name: 'Specification Gate', checks: 'work item linter', decision: 'the owner accepts'},
  ],
};

describe('Stepper', () => {
  beforeEach(() => {
    render(<Stepper journey={JOURNEY} />);
  });

  it('starts at the first state and shows the gate ahead of it', () => {
    const stepper = screen.getByTestId('journey-stepper');

    expect(screen.getByRole('button', {name: 'Idea'}).getAttribute('aria-current')).toBe('step');
    expect(stepper.textContent).toContain('From Idea to Backlog through the Jot Gate');
    expect((screen.getByRole('button', {name: 'Back'}) as HTMLButtonElement).disabled).toBe(true);
  });

  it('passes the gate ahead on the next button and shows the following gate', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Pass the Jot Gate'}));

    expect(screen.getByRole('button', {name: 'Backlog'}).getAttribute('aria-current')).toBe('step');
    expect(screen.getByTestId('journey-stepper').textContent).toContain('work item linter');
    expect(screen.getByTestId('journey-stepper').textContent).toContain('the owner accepts');
  });

  it('jumps to a state from its button and says when the last one is reached', () => {
    fireEvent.click(screen.getByRole('button', {name: 'Open'}));

    expect(screen.getByTestId('journey-stepper').textContent).toContain('Open is the last stage');
    expect((screen.getByRole('button', {name: 'Done'}) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole('button', {name: 'Back'}) as HTMLButtonElement).disabled).toBe(false);
  });
});
