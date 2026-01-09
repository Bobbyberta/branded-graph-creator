# Branded Graph Creator

A production-quality web app for creating branded, slide-ready infographics with config-first architecture.

## Overview

This application allows users to:
- Paste CSV/tab-delimited data
- Generate various chart types (line charts, bar charts)
- Apply custom branding (colors, fonts, spacing)
- Create slide-ready exports (PNG/SVG) at 16:9 aspect ratio
- Manage chart configurations and presets

## Features

- **Config-First Architecture**: All charts are driven by a single JSON configuration object
- **Multiple Chart Types**: Line charts, bar charts (grouped and stacked)
- **Brand Customization**: Full control over colors, fonts, and styling
- **Data Validation**: Robust CSV parsing with validation and error handling
- **Export Capabilities**: High-resolution PNG and SVG exports
- **Slide-Ready**: Optimized for 16:9 presentation format

## Development

### Prerequisites

- Node.js 18+ 
- npm 9+

### Installation

```bash
npm install
```

### Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
branded-graph-creator/
├── src/
│   ├── app/              # Next.js app directory
│   ├── components/       # React components
│   ├── lib/              # Core logic (parsing, validation, rendering)
│   ├── types/            # TypeScript type definitions
│   └── config/           # Configuration and presets
├── public/               # Static assets
└── Cursor Execution Ruleset.md  # Detailed implementation rules
```

## Implementation Phases

The project follows a phased implementation approach. See `Cursor Execution Ruleset.md` for detailed phase requirements.

## License

MIT
