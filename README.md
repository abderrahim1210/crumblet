<p align="center">
  <img src="./logos/crumblet-logo.svg" alt="crumblet" width="360" />
</p>

<p align="center">
  <b>Tiny toast notifications with hold-to-confirm. Zero dependencies.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/npm/v/crumblet?color=7571ff" alt="npm version" />
  <img src="https://img.shields.io/npm/l/crumblet?color=7571ff" alt="license" />
</p>

Works with React, Vue or plain JavaScript.

<p align="center">
  <img src="https://raw.githubusercontent.com/abderrahim1210/crumblet/main/logos/demo.gif" alt="crumblet demo" width="600" />
</p>

## Features

- Five types: `success`, `error`, `info`, `warning` and `vital`
- `vital` messages stay until the user presses and holds to confirm
- Animated SVG icons, dark mode and right-to-left support
- Timers pause on hover

## Install

```bash
npm install crumblet
```

## Usage

```ts
import { crumblet } from 'crumblet';

crumblet.success('Post published');
crumblet.error('Upload failed');
crumblet.info('New message', { duration: 6000 });
crumblet.warning('Your session ends soon');
```

## Vital messages

A `vital` toast never closes by itself. The user has to **press and hold** the button for 1.2 seconds. The promise resolves once they do.

```ts
await crumblet.vital('Your password was changed', { holdText: 'Hold to confirm' });
```

## Options

| Option | Applies to | Description |
|:--|:--|:--|
| `duration` | all except `vital` | Time in milliseconds, 4000 by default. Pauses on hover |
| `holdText` | `vital` | Button label |

## Theming

Dark mode follows a `.dark` class or `data-theme="dark"` on the page. Right-to-left pages are supported.

## License

MIT
