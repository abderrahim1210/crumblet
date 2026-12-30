# crumblet

Tiny toast notifications with a **hold-to-confirm** type for messages that must not be missed. Zero dependencies. Works with React, Vue or plain JavaScript.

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
