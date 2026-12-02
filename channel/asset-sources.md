# Pixel prop sources

## Pixel Art Atlas, added 10 November 2026

Robert supplied https://huggingface.co/datasets/Angais/pixel-art-atlas-1.4m during the UK v7 review. The dataset card describes 1,409,404 synthetic native 16×16 transparent sprites, with caption and subject metadata. It lists CC0 1.0 with additional source/model provenance qualifications; keep the original card with any selected asset record.

Use selected tiles for small props, icons and repeated background details. Keep Miko's established larger artwork for expressive close-ups. At 1080×1920, a 16×16 source enlarged to a hero object will have very large pixels; inspect at the intended size before selecting it.

Search by subject, inspect the actual image, and import only selected sprites into `public/pixel/props/`. Keep source URL, row_id, caption, subject and local filename in the episode asset manifest. Use nearest-neighbour sampling and integer scaling for screen-space tiles. Do not download the whole dataset by default. Captions are approximate generator labels, not a visual guarantee. This source has been registered for future authoring; no atlas tile was added to the UK v7 export.
