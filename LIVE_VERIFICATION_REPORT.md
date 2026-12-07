# Live Verification Report — Obsidian Community Plugins (`obsidian-community-plugins`, Cycle 31)

- **Verified At:** 2026-12-07 18:30 KST (AgentCLIHub Built-in Browser + Official `obsidianmd/obsidian-releases` Live Catalog & Stats JSON)
- **Domain:** `obsidian-community-plugins` (Brand-new unexplored domain)
- **Cost:** $0 (Official distribution via GitHub PR to `obsidianmd/obsidian-releases` is $0)

## 1. Live Obsidian Catalog Comparison (11,346 Total Plugins)

| Keyword | Total Plugins | Top Plugins & Live Downloads | Market Verdict |
| --- | ---: | --- | --- |
| `claude` | 187 | `copilot` (**4,280,106**), `realclaudian` (**2,922,837**), `agent-client` (**356,310**) | Massive AI demand (7.5M+ downloads!) |
| `mcp` | 77 | `obsidian-local-rest-api` (**899,161**), `fast-note-sync` (**195,181**) | Massive AI/MCP demand |
| **`pii`** | **1** | `vaultlens-ai-context` (25 downloads) | **Extreme Blue Ocean (1 plugin in 11,346!)** |
| **`llms.txt`** | **1** | `linten` (45 downloads) | **Extreme Blue Ocean (1 plugin in 11,346!)** |
| `korean` | 31 | `korean-grammar-assistant` (6,868), `korean-spellchecker` (5,342) | Moderate niche |

## 2. Selected Product — **VaultSafe Context** (`vaultsafe-context`)
- **Problem:** Millions of Obsidian users connect vaults to Claude/ChatGPT/MCP, risking accidental leakage of emails, phone numbers, API keys, credit cards, and personal identifiers — and lack a 1-click `llms.txt` / `CLAUDE.md` exporter that honors `ai-exclude: true` frontmatter.
- **Core Features (100% Offline, Desktop + Mobile `isDesktopOnly: false`):**
  1. **Reversible PII & Secret Redaction:** Masks emails, phone numbers, API keys (`sk-`, `ghp_`, `AKIA`), credit cards, SSNs, and KR RRNs into `[EMAIL_1]`, `[SECRET_1]` tokens before copying to AI, then restores AI replies back to real values locally.
  2. **1-Click `llms.txt` & `CLAUDE.md` Export:** Compiles selected vault notes while automatically skipping notes with `ai-exclude: true` in YAML frontmatter.
- **Monetization:** Free Core on Obsidian Community Directory (`$0` PR submission) + Optional Pro ($19 lifetime via GitHub Sponsors / Gumroad, transparently disclosed).
- **Next Step (Cycle 32 — Even):** Publish public repo `OnTechnologyCo/obsidian-vaultsafe-context`, GitHub Release `1.0.0` (exact Obsidian release assets: `main.js`, `manifest.json`, `styles.css`), live interactive web simulator on GitHub Pages, and verify end-to-end in built-in browser!
