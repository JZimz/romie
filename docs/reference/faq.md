# FAQ

## Why didn't my game get a name after importing?

ROMie matches games by hashing the file and looking it up in the RetroAchievements database. If a game doesn't match, it's usually because:

- The ROM is a patched, hacked, or regional variant that isn't in the RA database
- The file was renamed or modified

The game still gets added to your library with the filename as the title. Editing display names isn't supported yet.

## Some games were skipped during sync, why?

Check the sync results summary for the skip reason. Common ones:

- **Already exists**: the file was already on the SD card. Not a problem, it was just skipped to avoid a redundant copy.
- **Unsupported system**: your device's firmware profile doesn't include that console. Check [Supported Devices](/devices/supported-devices).
- **Unsupported format**: the file format isn't in the profile's accepted list for that system. You may need a different ROM format.
- **Drive disconnected**: the ROM is on a drive that isn't plugged in right now.

## My SD card path changed, what do I do?

Editing a device isn't supported yet, so add the SD card again as a new device at its new location. This happens sometimes on Windows when a drive letter changes, or on macOS after a restart.

## Can I use ROMie with multiple SD cards for the same device?

Yes. Just add a device entry for each SD card. Give them distinct names like "MiyooMini Main" and "MiyooMini Backup" and point each one at the right mount path when you're ready to sync.

## Will syncing delete games already on my SD card?

Only if you enable the **Clean destination** option before syncing. With that off (the default), ROMie only adds files, it never removes what's already there.

## Can I back up my library?

Yes. Open **Settings** and, under **Database Management**, click **Export** next to **Export Backup**. This saves a `.zip` file with your full library database including tags, devices, and settings. To restore it later, click **Restore** next to **Restore Backup** on the same screen. ROMie will restart and load your backed-up data.

## Where does ROMie store its data?

ROMie keeps your library in a local database on your machine. Your ROM files and library never leave it. ROMie makes these external connections:

- **RetroAchievements API**: game metadata and achievements, only if you've set that up
- **romie.jzimz.com**: checking for and downloading app updates (macOS and Windows)
- **Sentry**: crash and error reports, plus performance data, so bugs can be found and fixed. Reports include technical details about the error and your system, your IP address, and a random ID generated for your install. If a file path or game name is part of the error, it can show up in the report, but your library and ROM files are never uploaded. You can turn this off in **Settings** under **Privacy** with **Send crash reports**; it takes effect the next time ROMie starts.

## ROMie won't start / something is broken

As a last resort, open **Settings** and click **Reset** next to **Reset Database** (you'll be asked to type `DELETE` to confirm). This clears your library and settings but won't touch your actual ROM files. If you have a backup, you can restore it immediately after.

If something is consistently broken, please [open an issue on GitHub](https://github.com/JZimz/romie/issues) with details about what happened.
