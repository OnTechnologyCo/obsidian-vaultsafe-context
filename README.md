# VaultSafe Context (v1.0.0) — Obsidian Plugin

**100% Offline, Desktop + Mobile Obsidian Plugin: Redact PII & API Secrets Reversibly Before Sending Notes to Claude, ChatGPT, or MCP — and Export `ai-exclude`-Aware `llms.txt` Bundles.**

- **Live Browser Simulator:** https://ontechnologyco.github.io/obsidian-vaultsafe-context/
- **Obsidian Release `1.0.0` (`main.js` + `manifest.json` + `styles.css`):** https://github.com/OnTechnologyCo/obsidian-vaultsafe-context/releases/tag/1.0.0
- **LLM Documentation (`llms.txt`):** https://ontechnologyco.github.io/obsidian-vaultsafe-context/llms.txt

## Features (100% Free Core)
- **Reversible PII & Secret Redaction:** Masks emails, phone numbers, API keys (`sk-`, `sk-ant-`, `ghp_`, `AKIA`), SSNs, and Korean RRNs into `[EMAIL_1]`, `[API_KEY_1]` tokens before copying to AI, then restores AI replies locally from in-memory token maps.
- **`ai-exclude: true` Frontmatter Guard:** Automatically blocks copying or exporting private notes tagged with `ai-exclude: true`.
- **1-Click Vault `llms.txt` Export:** Compiles non-excluded vault notes into a clean, redacted `llms.txt` context bundle.
- **Zero Telemetry & Mobile Compatible:** `isDesktopOnly: false`, zero external network requests.

## Installation (BRAT or Manual)
1. **BRAT:** Install Obsidian BRAT and add `OnTechnologyCo/obsidian-vaultsafe-context`.
2. **Manual:** Download `main.js`, `manifest.json`, and `styles.css` from [Release 1.0.0](https://github.com/OnTechnologyCo/obsidian-vaultsafe-context/releases/tag/1.0.0) into `<Vault>/.obsidian/plugins/vaultsafe-context/` and enable **VaultSafe Context**.

## Transparency & Support
The core Obsidian plugin is free and MIT-licensed. Optional funding and future Pro team-policy packs are supported via [GitHub Sponsors](https://github.com/sponsors/OnTechnologyCo).
