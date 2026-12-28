# ZEMS React Components

The ZEMS design system as React components, styled from the identity tokens in `40_design/zems_identity`. The module
holds the primitives of the ZEMS design library (buttons, fields, tables, tabs, callouts, cards and more). It also holds
the documentation components built from them: site header and footer, side navigation, library cards, FAQ items, code
blocks with Java colouring and a Copy button, and more. The stylesheet is generated from the token files on every build,
follows the visitor's light or dark preference, and has no rounded corners anywhere.

Every component renders the same markup on a static page (`renderToStaticMarkup`, never hydrated) and in a hydrated app.
The two behaviours, Tabs and Copy, work in both: a hydrated app enhances itself, a static page loads a small enhancement
script. Without a script, every tab panel shows under its own heading and code blocks have no Copy button. The
disclosures (FAQ items, companion rows, navigation groups) still open and close, as they are plain `<details>` elements.

The package ships as source to the public mirror as the site's build input; it is not published as a package.

## Add it to a frontend

This is the way inside the monorepo, where the frontends are one npm workspace. Build the module first: the package
serves its built files from `target/dist`.

```bash
npm install
npm run build --workspace @zems/react-components
```

Then add it by its exact version (the `version` in its `package.json`) to the frontend's `package.json`. Put it beside
the frontend's own React, because the module takes React as a peer dependency and does not bundle it. The module and the
frontend are both members of the repo's npm workspace, so npm links the module:

```json
{
  "dependencies": {
    "@zems/react-components": "<version>",
    "react": "<react version>",
    "react-dom": "<react version>"
  }
}
```

A frontend outside the workspace adds it by local path (`"file:../../10_lib/react_components"`) instead. That symlink
reaches the module's own `node_modules`, which would hand the components a second copy of React, and the first component
with a hook (Tabs, CodeBlock) would throw. Tell Vite to use one copy, in `vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: {dedupe: ['react', 'react-dom']},
});
```

## Use the components

Import the stylesheet once, then the components:

```tsx
import '@zems/react-components/style.css';
import {Button, Callout, Tabs} from '@zems/react-components';

export function GettingStarted() {
  return (
    <>
      <Callout variant="note" title="Zero third-party dependencies">
        Every ZEMS library runs on the JDK alone.
      </Callout>
      <Tabs
        label="Add the dependency"
        panels={[
          {id: 'dep-maven', label: 'Maven', content: <p>Add the dependency to your pom.xml.</p>},
          {id: 'dep-gradle', label: 'Gradle', content: <p>Add the dependency to build.gradle.kts.</p>},
        ]}
      />
      <Button variant="primary" href="/start">
        Get started
      </Button>
    </>
  );
}
```

In a hydrated app (`hydrateRoot` or `createRoot`) that is all: the Tabs switch panels by click and by the arrow keys.

## Build a documentation page

The documentation components are built from the primitives: a library card holds a code block, buttons and companion
rows. A code block with `language="java"` colours its source in the design's five syntax colours; any other language
renders uncoloured.

```tsx
import {CodeBlock, LibraryCard} from '@zems/react-components';

const SAMPLE = 'Value<LocalDate> when = Value.localDateOf("2026-13-99");';

export function ValueCard() {
  return (
    <LibraryCard
      name="value"
      glyph="v"
      href="/value"
      coordinate="dev.zems.lib:value"
      description="Immutable value types for Java."
      code={<CodeBlock language="java">{SAMPLE}</CodeBlock>}
      actions={[
        {label: 'Getting started', href: '/value/start', variant: 'primary'},
        {label: 'Javadoc', href: '/value/javadoc'},
      ]}
      companions={[
        {
          name: 'value_io',
          glyph: 'vi',
          kind: 'I/O',
          coordinate: 'dev.zems.lib:value_io',
          description: 'Records to JSON or binary CBOR and back.',
          links: [{label: 'Getting started', href: '/value-io/start'}],
        },
      ]}
    />
  );
}
```

The code block gets its Copy button once the app is hydrated, where the browser offers `navigator.clipboard`. A block
that should never show one takes `copy={false}`. A library that is not released yet takes `soon`: the card shows the
Soon corner and its actions render disabled, without a link.

## Enable Tabs and Copy on a static page

A page rendered with `renderToStaticMarkup` and never hydrated needs the enhancement script. Call it once from the
page's client entry:

```ts
import '@zems/react-components/style.css';
import {enhance} from '@zems/react-components/enhance';

enhance();
```

Load the script only on pages React never hydrates: it changes the DOM, and hydration would then find markup it did not
render. The same call adds the Copy button to every code block, where the browser offers `navigator.clipboard`. A Tabs
that should never switch, on either kind of page, takes `enhance={false}`.

## Preview

`npm run dev` serves a preview page at http://127.0.0.1:40204 with every component in each variant the design library
documents, hydrated at `/` and as a static page at `/static.html`. A token edit in `40_design/zems_identity` shows up on
the open page without a restart.
