# Supported Systems

These are the systems ROMie can identify and organize. Whether a system can be synced to your device depends on your firmware profile, check [Supported Devices](/devices/supported-devices) for per-device details.

| System                                | Formats                                        |
| ------------------------------------- | ---------------------------------------------- |
| NES / Famicom                         | `.nes`                                         |
| SNES / Super Famicom                  | `.sfc`, `.snes`, `.smc`                        |
| Nintendo 64                           | `.n64`, `.z64`, `.v64`                         |
| GameCube                              | `.iso`, `.rvz`, `.gcm`                         |
| Game Boy                              | `.gb`, `.dmg`                                  |
| Game Boy Color                        | `.gbc`                                         |
| Game Boy Advance                      | `.gba`                                         |
| Nintendo DS                           | `.nds`                                         |
| Nintendo DSi                          | `.nds`, `.dsi`, `.srl`                         |
| Virtual Boy                           | `.vb`                                          |
| PlayStation Portable                  | `.iso`                                         |
| Sega Genesis / Mega Drive             | `.md`, `.gen`, `.smd`                          |
| Sega Master System                    | `.sms`                                         |
| Game Gear                             | `.gg`                                          |
| Atari 2600                            | `.a26`, `.bin`                                 |
| Atari Lynx                            | `.lnx`                                         |
| Neo Geo Pocket / Neo Geo Pocket Color | `.ngp`, `.ngc`                                 |
| PC Engine / TurboGrafx-16             | `.pce`                                         |
| MSX / MSX2                            | `.dsk`, `.mx1`, `.mx2`, `.rom`, `.cas`, `.m3u` |
| WonderSwan / WonderSwan Color         | `.ws`, `.wsc`                                  |
| Arcade                                | `.zip`, `.bin`                                 |

## Notes

Any of these can also be imported inside a `.zip` or `.7z` archive, as long as the archive holds a single ROM. Archives are copied to your device as-is, so whether a game loads depends on the emulator. If a compressed game doesn't load on your device, try the uncompressed file.

**PlayStation** isn't supported yet. Most PlayStation games are multi-file (`.cue` + `.bin`) or multi-disc, which ROMie can't import correctly yet. [Track progress →](https://github.com/JZimz/romie/issues/130)

**Nintendo DS** hashing for RetroAchievements identification is currently turned off. DS games still import, but won't be matched against the RA database.
