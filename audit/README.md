# Source review • 2026-12-21

Workshop 2216659254, Princes of Darkness 1.21.2. Russian terms from Workshop 2977359050, «Литературный перевод POD» 26.03.9, targeting CK3 1.21.1.1. This is a static script review. No game session or save was used.

## Reading refs.json

The keys are internal realm IDs. All references are relative to the installed mods. The public bundle excludes this index.

- `start` and `targets` point to 1-based lines in `common/scripted_effects/POD_umbra/POD_umbra_location_effects.txt`. Read the surrounding limits for each target. The switch starts at line 67. Shadowlands also calls POD_return_perk_effect at line 504, with eight targets at lines 1641–1679. Compare with `common/scripted_triggers/POD_umbra_realm_triggers.txt` and POD_return_perk_trigger.
- `region` and `tags` correspond to named triggers in `common/scripted_triggers/POD_umbra_triggers.txt`. Access checks start at 62, travel validation at 1019. See also `common/scripted_triggers/POD_gauntlet_triggers.txt` and pay_for_spirit_travel_effect in `common/scripted_effects/POD_umbra/POD_umbra_gauntlet_effects.txt`.
- `actions` list action families from POD_create_umbra_location in `common/scripted_effects/POD_umbra/POD_umbra_effects.txt`. Search for the action plus _choose in `common/scripted_guis/POD_umbra_guis.txt`. Training and search stages are grouped. Caliburn starts at 1976. Planetary artifacts and perk requirements run from 2091 to 3119.
- `finds` reference location-specific possibilities in `common/scripted_effects/POD_umbra/POD_umbra_discovery_effects.txt` (selection 123–1610, results 1611 onward). Generic and regional results are summarized separately. Special story outcomes include `events/POD_umbra/POD_umbra_gp_events.txt` events 107 and 114–116. Activity eligibility and random modifiers can depend on the explorer and ruler. Cards summarize representative outcomes.
- The sidebar uses `gui/hud.gui` and `gui/POD_windows/POD_window_umbra.gui`. In `common/scripted_guis/POD_umbra_guis.txt`, inspect umbra_initiate, assign_umbra_explorer_choose, umbra_expedition_choose and umbra_expedition_send_explorer. Progress and timing come from `common/script_values/POD_umbra_values.txt`, `common/character_memory_types/POD_memories.txt` and POD_umbra_level_effects.txt. Expedition completion and return are in POD_umbra_expedition_effects.txt in the same effects directory.
- Names and background use `localization/english/gui/POD_umbra_window_l_english.yml` and `localization/russian/gui/POD_umbra_window_l_russian.yml`, keys umbra_realm_ID and umbra_realm_ID_desc. Action labels use ACTION_confirm. Find names use umbra_discovery_FIND. Perks use PERK_name.

## Exceptions and follow-up

- Four bonus rolls in POD_umbra_location_effects.txt lines 35–62 occur when revealing neighbors. Null Zone is also discoverable via Midrealm. First City is created in `events/POD_1230objectives/POD_1230objectives.txt` at 5987. Yomi uses the Broken Mirror action (1275), the Labyrinth can use the Veinous Stair (1307), and Sokhta has a shortcut in `common/lifestyle_perks/POD_fera/00_commongifts_01_bastet_tree_perks.txt` at 168.
- 344 unordered discovery pairs after merging repeated edges and expanding capital regions. The chart hides the three special-to-Earth links from First City, Yomi and Null Zone. Their cards retain them. Earth is automatically known. Isolated or event-only travel effects such as Hades are outside the known-realms sidebar dataset.
- Check the Earth mine condition, Return checks in Tempest, Stormwall and Sea of Shadow, date changes, character-specific eligibility, expedition outcomes and rare reveals in game after each major patch. The index establishes script branches rather than reachability for a single campaign.
