# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a fork of the [Flipper Zero official firmware](https://github.com/flipperdevices/flipperzero-firmware). The firmware is written primarily in C (with some C++ and ARMv7-M assembly) and targets the STM32WB55 microcontroller. The default hardware target is `f7`; `f18` is the dev board target.

## Build System

The project uses **fbt** (Flipper Build Tool), a SCons-based wrapper. All commands are run from the repo root.

```bash
# Full firmware build (default target: fw_dist)
./fbt

# Build and flash via SWD debugger
./fbt flash

# Build and flash via USB
./fbt flash_usb_full

# Build for a specific hardware target
./fbt TARGET_HW=18 flash_usb_full

# Build a single external app by appid
./fbt fap_<appid>

# Build and launch app on connected Flipper via USB
./fbt launch APPSRC=applications_user/my_app

# Build all external apps (.fap files)
./fbt faps

# Build firmware update package
./fbt updater_package

# Open interactive CLI session over USB
./fbt cli

# Generate VS Code config
./fbt vscode_dist
```

**Build flags:**
- `COMPACT=1` — smaller binary
- `DEBUG=0` — disable debug symbols
- `VERBOSE=1` — verbose build output
- `FIRMWARE_APP_SET=unit_tests` — include test apps

### ufbt (for external app development only)

For developing a single external app without building the full firmware, install [ufbt](https://pypi.org/project/ufbt/) and run it from the app directory:

```bash
pip install ufbt          # one-time setup
ufbt                      # build app
ufbt launch               # build + upload via USB
ufbt debug                # build + attach GDB
```

## Linting and Formatting

```bash
./fbt lint           # check C/C++ formatting (clang-format)
./fbt format         # auto-fix C/C++ formatting
./fbt lint_py        # check Python files (black)
./fbt format_py      # auto-fix Python files
./fbt lint_all       # run all linters
./fbt format_all     # run all formatters
```

Run `./fbt format` before every commit. CI will reject unformatted code.

## Unit Tests

Tests run on real hardware only — there is no simulation runner.

```bash
# 1. Build firmware with tests included
./fbt FIRMWARE_APP_SET=unit_tests updater_package

# 2. Flash the build (including SD card resources)
./fbt flash_usb_full

# 3. Open CLI and run tests
./fbt cli
# then inside the CLI:
unit_tests            # run all tests
unit_tests <name>     # run a specific test by app name
```

## Architecture

### FURI — the OS layer

`furi/` is the core OS abstraction layer over FreeRTOS. Key primitives:

- **Threads** (`FuriThread`) — lightweight cooperative tasks with priority levels
- **Message queues** (`FuriMessageQueue`) — primary IPC mechanism between threads
- **Mutexes/semaphores** — `FuriMutex`, `FuriSemaphore`
- **Timers** (`FuriTimer`) — one-shot and periodic
- **Pub-sub** (`FuriPubSub`) — broadcast event system used by hardware abstraction layers
- **Record system** (`furi_record_open` / `furi_record_close`) — global named service registry; subsystems publish themselves as records so apps can look them up by name rather than using global pointers

### Hardware Abstraction — `furi_hal/`

`furi_hal` provides the MCU peripheral drivers (USB, UART, SPI, I2C, power, radio, etc.). It lives inside the target-specific folder (`targets/f7/furi_hal/`). Apps access hardware exclusively through these APIs, never registers directly.

### Application types

Defined in `application.fam` manifests (`App()` function). The `apptype` field determines lifecycle and placement:

| Type | Where it runs |
|------|--------------|
| `SERVICE` | Launched at early boot, runs forever |
| `APP` | Standard menu app |
| `SYSTEM` | No menu entry; launched by other apps or CLI |
| `PLUGIN` | Embedded plugin, listed under Plugins menu |
| `SETTINGS` | System settings menu |
| `STARTUP` | Callback only, no separate thread |
| `EXTERNAL` | Compiled as `.fap` file, runs from SD card |
| `DEBUG` | Debug menu only |

### Application directory layout

```
applications/
  main/          # core user-facing apps (NFC, SubGhz, IR, RFID, BadUSB, …)
  services/      # system services (GUI, BT, storage, power, loader, …)
  settings/      # settings screens
  system/        # utilities (JS engine, OTA updater, HID remote, …)
  debug/         # factory test apps
applications_user/   # your external apps live here
```

Each app directory contains:
- `application.fam` — manifest (appid, apptype, name, icon, stack_size, sources, …)
- `*.c` / `*.h` source files
- Optional `images/`, `resources/` subfolders

### External apps (FAP files)

FAPs are position-independent ELF files loaded into RAM at runtime by the App Loader service. They must set `apptype = FlipperAppType.EXTERNAL` in their manifest. The App Loader checks major API version compatibility before running a FAP — mismatched API versions are rejected. FAP API headers are exported from `sdk_headers` in service manifests.

### GUI model

The GUI service uses a **ViewPort / ViewDispatcher** pattern:
- `ViewPort` — raw canvas draw callback + input callback; used by simple apps
- `ViewDispatcher` — manages a stack of `View` objects with navigation; used by complex apps with multiple screens
- Pre-built UI widgets: `Menu`, `Submenu`, `TextInput`, `Dialog`, `Popup`, `ByteInput`, `FileBrowser`, etc.

### Sub-GHz / Radio

`applications/main/subghz/` contains the Sub-GHz application. Protocol encoders/decoders live in `lib/subghz/protocols/`. New protocols are added by implementing the `SubGhzProtocol` interface there, not inside the app itself.

## Coding Style

- **Indentation:** 4-space tabs
- **Type names:** `PascalCase` (e.g., `FuriThread`, `SubGhzKeystore`)
- **Functions:** `snake_case` with file/module prefix (e.g., `furi_thread_alloc`, `gui_add_view_port`)
- **Allocation pattern:** `foo_alloc()` / `foo_free()` — every allocating function must have a matching free
- File names: lowercase, alphanumeric + underscores, extensions `.c` `.h` `.cpp` `.hpp`
- Directory names: alphanumeric + underscores only

## Key Environment Variables

| Variable | Effect |
|----------|--------|
| `FBT_NOENV=1` | Skip toolchain download; use system PATH (Linux/macOS only) |
| `FBT_TOOLCHAIN_PATH` | Custom toolchain directory (default: `toolchain/`) |
| `FBT_VERBOSE=1` | Extra debug output from fbt |
| `FBT_NO_SYNC=1` | Skip `git submodule update` on startup |
| `SWD_TRANSPORT` | Override SWD probe auto-detection |
