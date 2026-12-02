# Blender skill review, 10 November 2026

Requested by Robert during the 30-second guitar pilot. Search combined the skills.sh leaderboard/CLI with source-file inspection and repository metadata. Counts below are a point-in-time signal, not a quality guarantee.

| Source | Observed usage | Fit | Decision |
|---|---|---|---|
| [arjun988/blender-skills](https://github.com/arjun988/blender-skills) | Repository 2,387 stars; animation roughly 502 installs in CLI search | Specific camera, lighting, animation and QA roles | Use those four skills; adapt MCP instructions to the existing headless bpy runner |
| [affaan-m/ecc, blender-motion-state-inspection](https://skills.sh/affaan-m/ecc/blender-motion-state-inspection) | 8.1K installs; parent repository 300,460 stars | Read structured scene state, contact, facing and animated bounds before judging renders | Use for the guitar .blend audit |
| [roble3/cc-blender-skill](https://github.com/roble3/cc-blender-skill) | Repository 156 stars; cameras 1.6K, lighting 1.8K, animation 1.9K installs | More detailed task guides and bpy examples | Inspected candidates; keep as a follow-up reference rather than loading another overlapping pack |
| [EL4CTEO/blender-skills](https://github.com/EL4CTEO/blender-skills) | Repository 932 stars | Blender 5.2 modeling, UV, animation, export workflows | Candidate for later asset-heavy work; source README checked, individual skills not yet applied |
| [MartinRapcan/blender-claude-skill](https://github.com/MartinRapcan/blender-claude-skill) | Repository 2 stars | Direct headless bpy scripting | File inspected; limited adoption, so not selected over better-used options |

The selected skills do not require changing the channel's style. Robert's brief and existing lessons override generic slow-camera or game-export defaults. The guitar scene remains 9:16, pixel characters on planes, and a Blender Eevee world. No Blender MCP server is installed; direct Blender Python already works here.

Installed locally in `.agents/skills/`: `lighting`, `camera-cinematography`, `animation`, `qa-review`, `blender-motion-state-inspection`.

Applied during the guitar pilot: separate camera/lens decisions, start/mid/end staging checks, opaque-pixel foot-baseline alignment for native GIFs, and a saved-file audit of character visibility, facing, scale, contacts and packed textures. The audit found static viewport visibility disabling animation evaluation when reopening the file; viewport visibility is now keyed alongside render visibility. It also caught a clipped explorer at the end of the dive.
