# Changelog
All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](http://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](http://semver.org/spec/v2.0.0.html).

## [Unreleased]
### Added
- Share button
- Option to enable or disable saving converted locations
- Automatic conversion on load via `auto` URL query parameter
- `normalizeName` function
- `setHistoryExpanded` function
### Changed
- `README.md` updated
- `loadLocationFromUrl` function modified
- `extractBaladCoordinates` function query parameter matching bug fixed
- `resetPageUrl` function modified
- `updatePageUrl` function modified
- `setOutputLinks` function modified
## [0.6] - 2026-12-20
### Added
- Support Bing Maps
- Support OsmAnd
### Changed
- `README.md` updated
- Input section visibility updated after successful conversion
- History section hidden while displaying conversion results
- Native browser confirmation dialogs replaced with SweetAlert2
## [0.5] - 2026-12-04
### Added
- Support Apple Maps
- Support Yandex Maps
- `.ghps` config
- Statcounter script
### Changed
- `extractCoordinates` function modified
- Waze Live Map URL bug fixed
- Neshan Maps share URL bug fixed
- `README.md` updated
## [0.4] - 2026-10-24
### Added
- Location preview
- Support OpenStreetMap
- `formatCoordinates` function
- `resetPageUrl` function
### Changed
- `convertLink` function modified
- `renderHistory` function modified
- `toPersianDigits` function modified
- `README.md` updated
## [0.3] - 2026-10-17
### Added
- Icons
- `updatePageUrl` function
- `loadLocationFromUrl` function
### Changed
- `README.md` updated
- `convertLink` function modified
- `renderHistory` function modified
- Coordinate labels updated
## [0.2] - 2026-10-11
### Added
- Location name
- Logo
### Changed
- `README.md` updated
- Clear history button bug fixed
- `renderHistory` function modified
- `saveHistory` function modified
- `convertLink` function modified
## [0.1] - 2026-10-04
### Added
- Support Google Maps
- Support Waze
- Support Neshan
- Support Balad


[Unreleased]: https://github.com/sepandhaghighi/mapoo/compare/v0.6...main
[0.6]: https://github.com/sepandhaghighi/mapoo/compare/v0.5...v0.6
[0.5]: https://github.com/sepandhaghighi/mapoo/compare/v0.4...v0.5
[0.4]: https://github.com/sepandhaghighi/mapoo/compare/v0.3...v0.4
[0.3]: https://github.com/sepandhaghighi/mapoo/compare/v0.2...v0.3
[0.2]: https://github.com/sepandhaghighi/mapoo/compare/v0.1...v0.2
[0.1]: https://github.com/sepandhaghighi/mapoo/compare/a0745b7...v0.1
