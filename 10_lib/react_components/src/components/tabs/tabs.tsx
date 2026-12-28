import {useRef, useState} from 'react';
import type {KeyboardEvent, ReactNode} from 'react';
import {nextTabIndex} from '../../enhance/tab-keys.ts';
import {classNames} from '../class-names.ts';
import {useClientValue} from '../use-client-value.ts';

export type TabPanel = {id: string; label: string; content: ReactNode};
export type TabsProps = {label: string; panels: readonly TabPanel[]; headingLevel?: 2 | 3 | 4; enhance?: boolean};

export function Tabs({label, panels, headingLevel = 3, enhance = true}: TabsProps) {
  const hydrated = useClientValue(() => true, false);
  const enhanced = enhance && hydrated;
  const [selected, setSelected] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const Heading = `h${headingLevel}` as const;

  function moveFrom(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const target = nextTabIndex(event.key, index, panels.length);
    if (target === undefined) return;
    event.preventDefault();
    setSelected(target);
    rootRef.current?.querySelectorAll<HTMLElement>('[role=tab]')[target]?.focus();
  }

  return (
    <div
      ref={rootRef}
      className={classNames('zm-tabs', enhanced && 'zm-tabs--enhanced')}
      data-tabs-label={label}
      data-tabs-static={enhance ? undefined : ''}
    >
      {enhanced && (
        <div className="zm-tabs__list" role="tablist" aria-label={label}>
          {panels.map((panel, index) => (
            <button
              key={panel.id}
              type="button"
              role="tab"
              className="zm-tabs__tab zm-type-ui"
              id={`${panel.id}-tab`}
              aria-controls={panel.id}
              aria-selected={index === selected ? 'true' : 'false'}
              tabIndex={index === selected ? 0 : -1}
              onClick={() => setSelected(index)}
              onKeyDown={(event) => moveFrom(event, index)}
            >
              {panel.label}
            </button>
          ))}
        </div>
      )}
      {panels.map((panel, index) => (
        <section
          key={panel.id}
          id={panel.id}
          className="zm-tabs__panel"
          role={enhanced ? 'tabpanel' : undefined}
          aria-labelledby={enhanced ? `${panel.id}-tab` : undefined}
          tabIndex={enhanced ? 0 : undefined}
          hidden={enhanced && index !== selected}
        >
          <Heading className={classNames('zm-tabs__heading', 'zm-type-ui-strong', enhanced && 'zm-sr')}>
            {panel.label}
          </Heading>
          {panel.content}
        </section>
      ))}
    </div>
  );
}
