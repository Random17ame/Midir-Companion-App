/* Companion 74 — concise player-facing skill strategy, informed by in-game review. */
window.MIDIR_ROTATION_REFERENCE={
  "as": {
    "name": "Alchemic Sharpshooter",
    "summary": "Build Fire and Water Alchemy Orbs for Tri-Assault, prioritize Ignis Plume and Aqua Volley, and maintain sustained pressure with Magnum Shot and Urgent Shot. Use utility skills when their effects are worth the time.",
    "skills": [
      [
        "Hermetic Harmony",
        "Elemental Synergy",
        "A passive that grants additional effects based on the elemental pairing of an attack.\n- Fire + Water: Increased damage.\n- Fire + Wind: Increased AoE splash.\n- Fire + Earth: Damage over time.\n- Water + Earth: Reduced enemy attack power.\n- Water + Wind: Freeze.\n- Wind + Earth: Blind.\n\nFire + Water is preferred for burst damage against bosses, as most bosses are immune to Freeze and Blind.\n\nHermetic Harmony also allows you to lock each skill's secondary element, preventing accidental selection of an unintended pairing."
      ],
      [
        "Ignis Plume",
        "Primary Damage Skill",
        "Fires an arrow infused with Fire alchemy, triggering three explosions centered on the targeted enemy. Its explosion radius scales with Crash Shot radius, while its damage benefits from both Crash Shot and Crash Shot Fragment damage bonuses.\n\nHaving the shortest cooldown among Alchemic Sharpshooter's unique attacks, Ignis Plume is the primary source of sustained damage."
      ],
      [
        "Aqua Volley",
        "Heavy Burst Damage",
        "A powerful archery attack infused with Water alchemy that benefits from Magnum Shot damage bonuses. Charging narrows its attack cone while significantly increasing damage. Fully charged attacks are preferred against bosses, while uncharged attacks offer excellent coverage for clearing groups of enemies.\n\nPrioritize using Aqua Volley whenever available. Certain Ogham Runes replace its charging mechanic with an alternative damage cycle."
      ],
      [
        "Tri-Assault",
        "Ultimate Burst Damage",
        "Consumes two fully charged Alchemy Orbs to unleash three powerful shots, with the final shot dealing exceptionally high damage. Fire + Water is generally preferred to maximize damage.\n\nWith a 36-second cooldown, Tri-Assault should typically be used as soon as it becomes available against bosses. Golden Time helps ensure the required Orbs are ready, even following a Bachram Boost.\n\nAlternatively, saving Tri-Assault for high-priority targets or specific damage windows makes it an exceptionally effective burst tool."
      ],
      [
        "Terra Scourge",
        "Persistent Damage and Utility",
        "Applies a damage-over-time effect to a targeted enemy, dealing damage every three seconds to both the target and nearby enemies as it moves.\n\nIts primary value comes from contributing passive hits during hit-check mechanics, triggering on-hit effects, and applying useful Hermetic Harmony effects such as damage over time that can bypass certain immunities or reduced enemy attack power.\n\nIts lengthy cast time makes it a lower priority for direct damage. Consider whether its utility outweighs the damage you could deal with other skills during that time."
      ],
      [
        "Ventus Howl",
        "Enemy Grouping",
        "Creates a vacuum tunnel that pulls nearby enemies into a line, setting up follow-up attacks such as a fully charged Aqua Volley or Tri-Assault.\n\nIts damage is significantly lower than Magnum Shot, and most bosses are immune to its pulling effect. Ventus Howl should generally be the first skill removed from a bossing rotation in favor of Magnum Shot.\n\nUse it for its crowd-control utility, not its damage."
      ],
      [
        "Magnum Shot",
        "Sustained Single-Target Damage",
        "The foundation of Alchemic Sharpshooter's sustained and unrelenting boss damage. With an Erg S50 bow, Magnum Shot has no cooldown and can animation cancel directly into Alchemic Sharpshooter skills, bypassing their loading times.\n\nIts limited splash damage makes it less effective against groups, but its consistent single-target damage and forced knockback make it excellent for maintaining pressure and kiting susceptible enemies.\n\nExpect to use Magnum Shot hundreds of times throughout longer encounters. Assigning it to a comfortable keybind is highly recommended."
      ],
      [
        "Urgent Shot",
        "Damage Amplification and Kiting",
        "Grants a 12% damage bonus to archery skills for 10 seconds, indirectly strengthening Alchemic Sharpshooter's unique attacks through their respective archery damage modifiers. Its 10-second base cooldown naturally aligns with Aqua Volley, making it easy to weave into an established rotation.\n\nUrgent Shot can also be used during hitstun or knockback, knocking susceptible enemies away and creating space when under pressure.\n\nWhile maintaining another cooldown may feel overwhelming at first, consistent Urgent Shot uptime becomes increasingly valuable as your rotation improves. Mastering this skill is one of the things that separates a Sharpshooter who is simply **well-geared** from one who is **well-played**."
      ],
      [
        "Golden Time",
        "Alchemy Orb Recovery",
        "Fully replenishes your Alchemy Orbs, allowing immediate use of Tri-Assault without rebuilding their charges.\n\nIts long cooldown makes it a situational tool rather than a solution for an inefficient rotation. It is particularly valuable following mechanics that prevent you from attacking, when Tri-Assault becomes available before you've had an opportunity to recharge your Orbs.\n\nGolden Time is also exceptionally useful alongside Bachram Boost, allowing two consecutive Tri-Assault casts without rebuilding Orbs between them."
      ]
    ]
  },
  "dd": {
    "name": "Dark Diviner",
    "summary": "Keep Thunderblight active and spend Dorcha deliberately. Hexshroud helps earn Dorcha back when you hit afflicted enemies, balancing Seething Mana’s empowered casts.",
    "skills": [
      [
        "Render Dorcha",
        "Dorcha Recovery",
        "Consumes MP to replenish Dorcha, the resource used by Dark Diviner skills."
      ],
      [
        "Render Mana",
        "MP Recovery and Efficiency",
        "Consumes one Dorcha to recover 30% of maximum MP and reduce spell MP consumption by 20% for 15 seconds. Using Render Dorcha during this window generates one additional Dorcha.\n\nUseful for maintaining MP during prolonged encounters while supporting Dorcha management."
      ],
      [
        "Seething Mana",
        "Empowered Spellcasting",
        "A toggle that empowers Magic and Dark Diviner skills with additional damage and piercing at the expense of Dorcha. Casting spells while Seething Mana is active also builds \"Residual Dorcha\", enabling the use of Twilight Surge.\n\nMaintaining Seething Mana is essential for maximizing boss damage. Hexshroud, Render Dorcha and Render Mana help sustain the additional resource consumption. Consider disabling it against weaker enemies where the additional damage is unnecessary."
      ],
      [
        "Thunderblight",
        "Sustained Damage and Amplification",
        "Creates a continuous chain of lightning that repeatedly damages enemies within range. Its damage scales with Lightning Bolt, and enemies affected by Thunderblight receive increased damage from Shadow Flare.\n\nMaintaining Thunderblight is fundamental to an effective Dark Diviner rotation. Reapply it whenever available and prioritize using Shadow Flare while Thunderblight is active.\n\nPressing the skill again redirects Thunderblight to your current target. Pressing Escape cancels it entirely, which is particularly important during mechanics that require you to stop dealing damage (e.g., mineral phases)."
      ],
      [
        "Hexshroud",
        "Dorcha Sustain",
        "Afflicts enemies with a debuff that silences susceptible targets and restores 0.5 Dorcha each time you hit an afflicted enemy with a Magic or Dark Diviner skill.\n\nPairing Hexshroud with multi-hit skills such as Thunder or Polar Vortex allows you to rapidly replenish Dorcha while continuing to deal damage.\n\nEffective use of Hexshroud helps sustain Seething Mana without frequently interrupting your rotation to use Render Dorcha."
      ],
      [
        "Shadow Flare",
        "Frequent Burst Damage",
        "Launches an explosive magic missile that damages enemies in its path, benefiting from Fireball damage bonuses. Enemies affected by Thunderblight receive significantly increased damage from Shadow Flare.\n\nWith its short 10-second cooldown, Shadow Flare should be prioritized whenever available while maintaining Thunderblight on your primary target.\n\nCertain Ogham Runes alter its Dorcha consumption and damage behavior, making resource management even more important."
      ],
      [
        "Polar Vortex",
        "Enemy Grouping and Persistent Damage",
        "Creates a vortex that pulls nearby enemies together and continuously damages them, setting up powerful follow-up attacks such as Shadow Flare, Thunder and Fireball.\n\nAgainst bosses immune to forced movement, prioritize using Polar Vortex during burst or Hexshroud windows, contributing passive damage and helping replenish Dorcha.\n\nThe Hoarfrost Ogham Rune synergy converts its sustained damage into a single powerful attack, sacrificing enemy grouping in favor of burst damage and amplifying subsequent magic attacks."
      ],
      [
        "Thunder",
        "Sustained Damage and Resource Recovery",
        "Strikes the targeted enemy and nearby enemies with repeated lightning strikes. Spirit Staff chain casting allows multiple charges to be loaded at once, significantly improving casting efficiency.\n\nThunder is the foundation of sustained staff-based Dark Diviner damage. With no cooldown, it should be your go-to attack whenever your higher-priority skills are unavailable. Its numerous hits also make it particularly effective for recovering Dorcha through Hexshroud and MP through Spirit Weapon effects.\n\nExpect to cast Thunder extensively throughout every encounter. Assigning it to a comfortable keybind is highly recommended."
      ],
      [
        "Twilight Surge",
        "Ultimate Burst Damage",
        "Unleashes a powerful magical explosion centered on the targeted enemy, damaging nearby enemies and benefiting from Bachram Explosion damage bonuses.\n\nRequires a fully charged \"Residual Dorcha\" gauge, built by expending Dorcha while Seething Mana is active. With a 36-second cooldown, Twilight Surge should generally be used whenever available against bosses to maximize its contribution throughout the encounter.\n\nConsider reserving it for high-priority targets or upcoming burst damage windows where immediate damage is particularly valuable."
      ]
    ]
  },
  "ek": {
    "name": "Elemental Knight",
    "summary": "Keep Instill Elements active, maintain Bash stacks and Rage Impact, and pair Shattering Windmill with Dynavolt Smash. Two-handed builds favor Smash; dual wielders favor Bash and Flashing Steel. Use mobility skills to stay in range and avoid danger.",
    "skills": [
      [
        "Instill Elements",
        "Elemental Empowerment",
        "A toggle that imbues your weapon with Fire, Ice and Lightning simultaneously, increasing damage and granting additional effects to Close Combat and Elemental Knight skills, including increased splash coverage, crowd control and defense penetration.\n\nInstill Elements continuously consumes MP and Stamina while active. Maintaining it throughout combat is fundamental to playing Elemental Knight effectively.\n\nWhale and Hamchi pets are highly recommended for their MP recovery effects, helping offset the ongoing resource consumption and maintain uninterrupted uptime."
      ],
      [
        "Dauntless Defense",
        "Defensive Counterattack",
        "Hold the skill key to reduce incoming damage and prevent knockback, then release it to unleash a counterattack. Successfully blocking attacks strengthens the counterattack and provides MP and Stamina recovery.\n\nIts primary value is survivability and resource recovery rather than damage. However, damage reduction is not damage immunity. Preventing your own knockback against powerful bosses can leave you exposed to consecutive hits that would otherwise have been avoided.\n\nExercise caution when using Dauntless Defense against heavy-hitting enemies. Sometimes being knocked away is the safer outcome."
      ],
      [
        "Dynavolt Smash",
        "Primary Burst Damage",
        "Unleashes a powerful lightning-infused melee attack that benefits from Smash damage bonuses.\n\nWith Instill Elements active, Dynavolt Smash deals additional damage to enemies affected by Shattering Windmill. Always aim to use Shattering Windmill before Dynavolt Smash, even against bosses immune to freezing.\n\nAs one of Elemental Knight's strongest attacks, prioritize maximizing its damage through proper skill sequencing, Bash stacks and Rage Impact.\n\nThe Thunderblade Ogham Rune synergy introduces an alternative damage cycle that changes how the skill is incorporated into your rotation."
      ],
      [
        "Shattering Windmill",
        "Primary AoE and Burst Setup",
        "An ice-infused sweeping attack that damages and freezes surrounding enemies, benefiting from Windmill damage and Windmill radius bonuses. Frozen enemies receive additional damage when the effect expires.\n\nShattering Windmill is Elemental Knight's primary AoE attack for clearing groups and waves of enemies. Allow enemies to be grouped together before freezing them in place to maximize its effectiveness.\n\nEven against bosses immune to freezing, Shattering Windmill sets up additional damage from Dynavolt Smash. Keep these two skills paired throughout your rotation."
      ],
      [
        "Blazing Assault Slash",
        "Mobility and Enemy Grouping",
        "Leaps toward a targeted enemy, delivering a fiery area attack that benefits from Assault Slash damage and Assault Slash range bonuses while pulling susceptible enemies together.\n\nIn high-level content, its primary value shifts from damage to mobility. Smash, Bash and Flashing Steel are generally preferred for sustained damage, particularly Smash for two-handed builds.\n\nDual-wielding Elemental Knights often remove Blazing Assault Slash from their damage rotation entirely due to the frequent availability of Flashing Steel. Reserve it for quickly closing distance or repositioning away from danger when other movement options are unavailable."
      ],
      [
        "Flashing Steel",
        "Sustained Damage and Mobility",
        "Dashes in the direction of your cursor, damaging enemies along its path. When on cooldown, Flashing Steel can be used again by consuming one Bash stack without resetting its existing cooldown.\n\nFlashing Steel is a cornerstone of dual-wielding Elemental Knight rotations, where rapid Bash stack generation allows for repeated casts and exceptional sustained damage.\n\nBe mindful of your cursor placement. Accurate directional control allows you to maintain offensive pressure, reposition around enemies and evade dangerous attacks without interrupting your rotation."
      ],
      [
        "Bash",
        "Sustained Damage and Stack Management",
        "Each successful Bash generates one Bash stack, or two when dual wielding, up to a maximum of five. These stacks amplify Close Combat damage and, by extension, the Elemental Knight skills that benefit from it.\n\nMaintaining five stacks should be a priority regardless of weapon choice. Stacks begin expiring after 20 seconds without using Bash.\n\nFor dual-wielding builds, Bash also fuels repeated Flashing Steel casts. Balance stack generation and consumption to maintain your damage bonuses while maximizing the frequency of Flashing Steel."
      ],
      [
        "Rage Impact",
        "Damage Amplification",
        "Applies a status effect that increases melee damage dealt to affected enemies by 15% for seven seconds. This benefits both your own attacks and those of your party members.\n\nMaintaining Rage Impact is a high priority, particularly during burst windows. Two-handed Spirit Weapons can reset its cooldown, while dual-wielding Elemental Knights must manage its cooldown more actively.\n\nAim for consistent uptime rather than saving it exclusively for Dynavolt Smash. Every melee attack during its duration benefits from the increased damage."
      ],
      [
        "Smash",
        "Sustained Single-Target Damage",
        "A powerful Close Combat attack that becomes particularly effective when wielding a two-handed weapon. Investing in Smash damage bonuses also strengthens Dynavolt Smash, making it a valuable gearing priority.\n\nSmash is a cornerstone of two-handed Elemental Knight rotations, providing consistent damage between Arcana skill cooldowns. Dual-wielding builds generally favor Bash and Flashing Steel instead.\n\nPairing Smash with Rage Impact further amplifies its damage when stronger attacks are unavailable."
      ],
      [
        "Windmill",
        "Defensive Damage Rotation",
        "A sweeping Close Combat attack that damages surrounding enemies. Investing in Windmill damage and Windmill radius also improves Shattering Windmill.\n\nWhile most Elemental Knights prioritize Smash or Bash for sustained damage, tank-oriented builds using a one-handed axe and shield may favor Windmill when holding enemy aggro. Its greater reliability under incoming attacks makes it a useful alternative to Smash, which is more easily interrupted."
      ],
      [
        "Charge",
        "Long-Range Mobility",
        "Rushes toward a targeted enemy, delivering a stunning blow. Normally requires a shield, although Giants and players with the appropriate reforge can bypass this requirement.\n\nCharge is particularly useful for approaching enemies beyond the range of Blazing Assault Slash or Flashing Steel. It also allows you to pursue moving enemies without having to anticipate where they'll stop.\n\nIts primary value is mobility rather than damage."
      ],
      [
        "Defense",
        "Encounter-Specific Utility",
        "Adopts a defensive stance to reduce damage from blockable attacks, with greater damage reduction when wielding a shield.\n\nIts usefulness in mid- and high-level combat is limited. Defense is primarily reserved for specific dungeon mechanics that require its use, rather than general damage mitigation."
      ]
    ]
  },
  "hs": {
    "name": "Harmonic Saint",
    "summary": "Keep Voice of Vitality and Echoes active, use Hands when someone is nearly down, and put Pall where your party can burst. Protect clear sightlines by never piling support circles on top of one another. Music performances are about getting another shot at Haunting.",
    "skills": [
      [
        "Blessing of Protection",
        "Survive the scary part",
        "Get protection in place before the party needs it, not after everything has gone wrong."
      ],
      [
        "Echoes of Salvation",
        "Keep it rolling",
        "If Echoes is sitting ready, you are probably leaving support on the table. Keep it working."
      ],
      [
        "Hand of Restoration",
        "The big heal",
        "Hands is your emergency button. Use it on the guy who almost died—not on someone who was already fine."
      ],
      [
        "Hymn of Resurrection",
        "Get pets back into the fight",
        "Primarily for reviving pets during combat. The party should not make you spend the whole fight resurrecting them."
      ],
      [
        "Pall of Ruination",
        "Party burst signal",
        "Give your damage dealers a clear moment to unload. Coordinate Pall with their actual burst, not just your cooldown."
      ],
      [
        "Pulse of Purification",
        "Keep the circles readable",
        "DON’T PUT CIRCLES ON CIRCLES. Overlapping them makes danger harder to see, and seeing the floor matters more than stacking pretty effects."
      ],
      [
        "Voice of Vitality",
        "100% uptime",
        "If it is not on your status list, have someone check your pulse. Its cooldown is shorter than its duration: keep it up all the time."
      ],
      [
        "Encore",
        "Another chance to play",
        "Reset your music buff cooldowns when Rate isn’t a Lie. More tries mean more chances at that elusive Haunting performance."
      ],
      [
        "Spirit Healing Wand",
        "Stronger heals when they matter",
        "Spirit Healing Wand Awakening improves healing effectiveness. Save its strengthened heals for the hardest, most important moments of a fight."
      ]
    ]
  },
  "sg": {
    "name": "Sacred Guardian",
    "summary": "Oath stays on, Pledge stays up, and boss attacks become Virtue opportunities when you parry. Reach 100, spend it on Divine Retribution, and repeat.",
    "skills": [
      [
        "Pledge of Penance",
        "Keep the circle active",
        "Pledge feeds your Virtue while the circle is up. Keep attacking to extend it, and use Retribution to refresh it."
      ],
      [
        "Provoke",
        "Invite the attack",
        "Be where the boss wants to hit so you can turn its aggression into a timed defense."
      ],
      [
        "Ardent Advance",
        "Gap close and build",
        "Move into the fight and take the Virtue. Distance also affects how soon it is ready again."
      ],
      [
        "Rend Armor",
        "Parry for Virtue",
        "Use it just before a hit to earn bonus Virtue and reset its cooldown. A good parry is progress toward another Retribution."
      ],
      [
        "Deliver Judgment",
        "Big Virtue gain",
        "Use it for damage and a sizable push toward 100 Virtue."
      ],
      [
        "Divine Retribution",
        "Spend 100 Virtue",
        "This is the payoff. Get to 100 quickly, spend it in a worthwhile boss window, and start building again."
      ],
      [
        "Fateweaver",
        "Step 1 · Prepare Oath",
        "Choose your defensive stats before activating Oath. The stronger the setup, the better the snapshot that follows."
      ],
      [
        "Golden Magic Wool",
        "Step 2 · Amplify the snapshot",
        "Pair Wool with Fateweaver to strengthen the defenses you are about to preserve. They work together; prepare both before Oath."
      ],
      [
        "Virtuous Oath",
        "Step 3 · Lock in the defenses",
        "Activate Oath after Fateweaver and Golden Magic Wool. Keep it active to gain Virtue and empower the rest of the SG kit."
      ],
      [
        "Bash",
        "Boost Windmill's foundation",
        "Build and preserve Bash stacks. Stronger base Close Combat hits feed stronger Windmill damage, which then feeds Sacred Guardian's abilities."
      ],
      [
        "Rage Impact",
        "Amplify melee damage",
        "Use Rage Impact to strengthen the melee damage feeding Windmill and your SG damage chain."
      ],
      [
        "Zealous Conviction",
        "Three-part sequence",
        "Move through all three stages; later stages add Virtue and return you to stage one."
      ]
    ]
  },
  "ev": {
    "name": "Explosive Vanguard",
    "summary": "Lance-centered burst built around maintaining Relentless Thrust's Mounted effect and Mana Shell capacity. Cycle Dreadnought Burst with Lance Charge, weave Thrust frequently, and use Blaze of Glory during a safe burst window. The contributor's rotation uses a 7/5 cooldown hat; adapt to your own reforge.",
    "skills": [
      [
        "Recharge Shells",
        "Recovery if Mana Shells run low",
        "Typically only needed after a mistake leaves fewer than five shells. Frequent Relentless Thrust weaving and Blaze of Glory's shell return should sustain a normal damage loop; avoid interrupting it for unnecessary recharges."
      ],
      [
        "Relentless Thrust",
        "Core weave · sustain Mounted and shells",
        "Weave regularly to keep Mounted active and replenish Mana Shells. Mounted benefits Blaze of Glory, Dreadnought Burst, and Lance Charge. Start with Relentless Thrust before bursting; Lance Impact is generally less useful for this job."
      ],
      [
        "Arc Impact",
        "Boss-focused · Flash Launcher synergy",
        "Arc Impact is especially useful against bosses and benefits from Flash Launcher damage reforges. Prioritize Flash Launcher Damage on chest/bodywear to strengthen this boss attack."
      ],
      [
        "Blast Zone",
        "Surrounding AoE · Grapple Shot synergy",
        "Attack grouped enemies around you. Grapple Shot damage reinforces Blast Zone; a Blue Echostone is a suitable place for that reforge."
      ],
      [
        "Drill Charge",
        "Movement and finisher recovery",
        "Use for line damage and repositioning. Following Blaze of Glory, the contributor uses two Relentless Thrusts and two Drill Charges before returning to the main sequence. Treat timing as build-dependent."
      ],
      [
        "Dreadnought Burst",
        "Mounted charge-powered boss burst",
        "Use while Relentless Thrust's Mounted effect is active. Dreadnought Burst inherits relevant Lance Charge damage bonuses and cooldown interactions; weave it with repeated Lance Charges rather than treating it as an unrelated finisher."
      ],
      [
        "Blaze of Glory",
        "Major finisher · shells restored",
        "Mounted applies to Blaze of Glory. It now returns 15 Mana Shells after the initial drain, allowing the skill to be used without forcing an immediate Recharge Shells recovery. Commit it during a safe attack window, then rebuild the normal combo."
      ],
      [
        "Lance Charge",
        "Main repeatable damage · Mounted scaling",
        "Use repeatedly with Mounted active from Relentless Thrust. Lance Charge's horseback (Mounted) distance scales damage, making horseback distance preferable to ordinary distance on boots. Cooldown reforges determine how rapidly charges fit into the Dreadnought Burst cycle."
      ],
      [
        "Lance Leap",
        "Situational spacing",
        "Keep as an optional way to create distance. It does not appear in the contributor's usual boss loop; positioning needs can still justify it."
      ],
      [
        "Lance Impact",
        "Not part of the routine boss loop",
        "Although it can provide Mounted, Relentless Thrust is generally preferable because it simultaneously maintains shells and the buff. Keep Lance Impact as situational utility, not a standard rotation requirement."
      ],
      [
        "Reforge priorities",
        "Horseback / Mounted boss build",
        "Boots: Lance Charge Horseback Distance over ordinary distance. Lance: Horseback Damage or Main Target Damage; put the other on a Red Echostone. Chest: Flash Launcher Damage for Arc Impact. Blue Echostone: Grapple Shot Damage for Blast Zone. Headgear: Lance Charge cooldown. These are player-tested priorities, not guaranteed perfect rolls."
      ],
      [
        "Veteran rotation example · 7/5 hat",
        "Timing example; 5/5 untested by contributor",
        "Open Relentless Thrust for Mounted. Then Dreadnought Burst → Relentless Thrust → Lance Charge ×3; repeat until Blaze of Glory is ready. After Blaze of Glory: Relentless Thrust ×2 → Drill Charge ×2 → regular combo. This specific pacing was used with a 7/5 hat; a 5/5 hat may require adjustment."
      ]
    ]
  },
  "ag": {
    "name": "Arsenal Gunner",
    "summary": "Build Transmutation Energy with Bullet Barrage, Heavy Artillery, Calamity Cannon and your first Fatal Scope shot. Every 100 energy fills one gold Energy Bullet. Spend complete bullets on Detonation Field, Tracer Pod, Crest and Fatal Scope follow-ups; use Crest to keep refilling while you fight.",
    "skills": [
      [
        "Gunner's Crest",
        "Spend 1 bullet · earn energy with Dual Guns",
        "Spend one full Energy Bullet to activate Crest for four minutes. While it's up, Flash Launcher, Shooting Rush, Bullet Storm, Grapple Shot and Bullet Slide each generate 50 energy when used. Keep Crest active to fuel your setup."
      ],
      [
        "Bullet Barrage",
        "Build 60–300 energy",
        "Hold for at least half a second to earn 60 energy, or fire for the full three seconds to earn 300 (three bullets). Longer firing also means a longer cooldown, from one to nine seconds."
      ],
      [
        "Heavy Artillery",
        "Generate 1 bullet",
        "Use it to deal damage and gain 100 energy. It's a builder, not a spender—take the free bullet when the shot fits."
      ],
      [
        "Calamity Cannon",
        "Generate 1 bullet",
        "Line up the shot and collect 100 energy. Don't hold it back because you think it spends a bullet—it builds one."
      ],
      [
        "Fatal Scope",
        "First shot builds · follow-ups spend",
        "Your first shot generates 100 energy. Release before full aim and you only get that shot; reach full aim to enter re-aim mode and fire an extra shot for each full Energy Bullet you spend. Normal full aim takes two seconds."
      ],
      [
        "Tracer Pod",
        "Spend 1 bullet · faster Fatal Scope",
        "Mark your priority target for one full Energy Bullet. Fatal Scope aims twice as fast against it: full aim takes one second instead of two. This doesn't stack with Detonation Field's aim bonus."
      ],
      [
        "Detonation Field",
        "Spend 1 bullet · overlap your circles",
        "Always put your circles on your circles. Layer fields under your targets, then land attacks there. Fatal Scope aims twice as fast against enemies inside the field; Tracer Pod doesn't make it any faster."
      ],
      [
        "Way of the Gun",
        "Coordinate your burst",
        "Prepare your position and energy before committing to the burst. Don't confuse its ammunition interactions with Transmutation Energy."
      ],
      [
        "Bullet Slide",
        "Crest: +50 energy",
        "Use it when repositioning helps; with Crest active, this Dual Gun skill generates half an Energy Bullet."
      ],
      [
        "Flash Launcher",
        "Crest: +50 energy",
        "Fit it between Arcana attacks. With Crest active it generates 50 Transmutation Energy, even though it doesn't cost an Energy Bullet."
      ],
      [
        "Bullet Storm",
        "Crest: +50 energy",
        "Use it on a worthwhile spread of targets. With Crest active, using this Dual Gun skill adds 50 energy."
      ],
      [
        "Reload",
        "Ammunition, not Energy Bullets",
        "A Dual Gun spirit can refill ordinary ammunition instantly. It does not refill Transmutation Energy, so keep your energy builders in rotation."
      ],
      [
        "Grapple Shot",
        "Dodge with i-frames · Crest: +50",
        "Keep it ready to evade dangerous attacks with its invulnerability frames. With Crest active, using it also earns 50 energy."
      ]
    ]
  },
  "fa": {
    "name": "Forbidden Alchemist",
    "summary": "Do your elemental preparation outside combat, keep all four amplification buffs, then spend the fight landing Fangs of Stone and your preferred Water Cannon or Heat Buster route. Build Alchemy orbs for Serpentcall or Chemical Carnival—both spend the whole stack.",
    "skills": [
      [
        "Elemental Compounding",
        "Prepare before the fight",
        "Set up your elemental formula outside combat. Make your choices before the pull so your attention stays on dealing damage once the fight begins."
      ],
      [
        "Compound Catalyst",
        "Prepare the right formula",
        "Only one Catalyst formula can be active at a time. Set up the bonus your build needs before you engage."
      ],
      [
        "Elemental Amplification",
        "Keep all four buffs",
        "Elevate your gameplay with full buffs. Pick all four elements and bring their bonuses into the fight."
      ],
      [
        "Fangs of Stone",
        "Your bread and butter",
        "One of your biggest damage sources and most-used skills. Lead moving enemies carefully—Fangs can miss if they move out of the impact area."
      ],
      [
        "Serpentcall",
        "Spend every Alchemy orb",
        "Your Tri-Assault equivalent. Build up the shared Alchemy orbs, then spend them all on a well-aimed Serpentcall. Its ground targeting can miss moving enemies."
      ],
      [
        "Chemical Carnival",
        "Target an enemy · spend every orb",
        "Select an enemy rather than a ground location. It uses the same Alchemy orbs as Serpentcall and consumes your entire stock, so plan which payoff you want."
      ],
      [
        "Water Cannon",
        "A main damage choice",
        "One of two popular base-Alchemy damage staples. Water Cannon and Heat Buster can perform similarly across a comparable window; favor whichever your build supports."
      ],
      [
        "Heat Buster",
        "A main damage choice",
        "The alternative to leaning into Water Cannon. Both can deliver comparable damage over time; build and preference decide. Amplify Heat Buster with Elemental Amplification or Elemental Wave."
      ],
      [
        "Elemental Wave",
        "Make Heat Buster hit harder",
        "Its benefit is also included in Elemental Amplification. Use either amplification route to supercharge Heat Buster and leave them high and dry."
      ],
      [
        "Flame Burst",
        "Feeds Serpentcall",
        "A core part of what makes Serpentcall work, but you generally won’t spend much of your Forbidden Alchemist combat rotation casting Flame Burst itself."
      ],
      [
        "Wind Blast",
        "Utility and spacing",
        "Push or reposition enemies when control matters. It is a utility button, not a damage-rotation priority."
      ],
      [
        "Shock",
        "Activate Brionac",
        "Use Shock to activate Brionac without consuming the once-per-day Demigod Transformation option. It is reusable sooner and with fewer consequences."
      ]
    ]
  },
  "mp": {
    "name": "Melodic Puppeteer",
    "summary": "Three puppets, three sets of attacks, and barely enough fingers to keep up. Downbeat Drop and Act 7 carry your damage; keep Live Wire active and thread Cutting Chorus through every opening you can find. This Arcana rewards fast hands and overlapping actions.",
    "skills": [
      [
        "Live Wire",
        "Keep the whole show connected",
        "A cornerstone of your rotation. Keep Live Wire working so your puppets can pile on the pressure without losing the rhythm."
      ],
      [
        "Downbeat Drop",
        "Your bread and butter",
        "One of your two big repeat attacks. Send it whenever it's ready, and keep the other puppets busy while it lands."
      ],
      [
        "Act 7: Climactic Crash",
        "Crash, charge, repeat",
        "Your other bread-and-butter attack. Hurl a puppet into the enemy, charge the next crash, and keep the hits coming faster than your fingers want to move."
      ],
      [
        "Cutting Chorus",
        "Weave it between everything",
        "While a summoned puppet is already attacking, slip Cutting Chorus between your other commands for an extra AoE hit at that puppet's location. Its short cooldown makes frequent weaving the whole point."
      ],
      [
        "Act 2: Threshold Cutter",
        "Keep another puppet flying",
        "Launch a puppet straight back into the action. If one enemy can't be hit by Act 2 again yet, find another target and keep your puppets moving."
      ],
      [
        "Act 4: Rising Action",
        "Fill the gaps with another hit",
        "Put a free puppet to work while Downbeat Drop and Act 7 cycle. Three puppets means there's almost always another attack to send."
      ],
      [
        "Act 6: Crisis",
        "Another button, another opening",
        "Bring Act 6 into the mix when your main attacks are busy. Use your spare puppet to keep the rotation packed instead of waiting around."
      ],
      [
        "Relentless Tempo",
        "Turn up the pace",
        "Lean into the speed of the Arcana: keep your puppets attacking together and make each available command count."
      ],
      [
        "Showstopper's Echo",
        "Build toward the grand finale",
        "Keep the Echo's extra puppet pressure rolling while you line up the next big hit."
      ],
      [
        "Showstopper",
        "Bring the house down",
        "This is your grand finale. Set the puppets loose, catch the boss in your best opening, and make the whole stage feel the impact."
      ]
    ]
  },
  "bb": {
    "name": "Blazing Brawler",
    "summary": "Keep Berserker’s Fury topped off, weave Fury spenders to maintain Absolute Fury, and chase critical hits to bring your combos back around faster. Choose between focused strikes and close-range area damage as the fight demands.",
    "skills": [
      [
        "Fire Within",
        "Build Fury",
        "Keep your Fury coming so you can afford your spenders and refresh Berserker’s Fury."
      ],
      [
        "Berserker’s Fury",
        "Keep it maxed",
        "Reach level 2 early and refresh as needed. Its long duration and low Fury cost make this a constant part of your damage."
      ],
      [
        "Piercing Gale",
        "Single-target Fury spender",
        "Your harder-hitting choice for one enemy or enemies lined up close in front. Spending Fury also activates Absolute Fury: 15% more damage for 10 seconds, without stacking with Rage Impact."
      ],
      [
        "Earthshaker",
        "Point-blank Fury spender",
        "Hit enemies all around you. Spend Fury to activate Absolute Fury and keep its 10-second damage boost rolling; it doesn't stack with Rage Impact."
      ],
      [
        "Radiant Storm",
        "Brawler’s nuke",
        "Your big burst hit. Unleash it as soon as it comes off cooldown, or save it for an imminent burst window. As a Fury spender, it also activates Absolute Fury, which doesn’t stack with Rage Impact."
      ],
      [
        "Ignite: Flurry of Fists",
        "Ignite combo opener",
        "Start the Arcana chain with a flurry of hits. From Link 5 onward, every critical hit cuts 20% of the full cooldown from all Ignite and Combo skills."
      ],
      [
        "Charging Strike",
        "Stage 1 opener",
        "Close the gap and start a Fighter combo when your follow-up is ready."
      ],
      [
        "Spinning Uppercut",
        "Stage 2 choice",
        "Keep your combo moving; critical resets may bring a follow-up back sooner than expected."
      ],
      [
        "Pummel",
        "Stage 3 rapid finish",
        "Land its three hit checks while hammering the key for the separate rapid-input sequence."
      ],
      [
        "Focused Fist",
        "Stage 1 / optional charge",
        "Tap for a quick opener or charge when you have the breathing room."
      ],
      [
        "Somersault Kick",
        "Stage 2 / three hits",
        "Three separate hits mean three chances for a Fighter cooldown reset."
      ],
      [
        "Drop Kick",
        "Stage 3 finisher",
        "Cap off the combo and be ready to go again if a critical reset opens the next route."
      ],
      [
        "Counter Punch",
        "Stage 2 animation cancel",
        "Your go-to cancel after a second-stage combo attack. You stay planted, and can cancel Counter Punch quickly to keep the next strike coming."
      ],
      [
        "Tumble",
        "Stage 2 animation cancel",
        "Another way to cancel a second-stage attack, with movement when you need it. Critical hits from Ignite or Combo skills reset Tumble's cooldown, so it's usually ready again."
      ],
      [
        "Ignite: Cyclone Drive",
        "Ignite Stage 2",
        "Spin into the next combo stage. From Link 5, each crit shortens all Ignite and Combo cooldowns by 20% of their full duration."
      ],
      [
        "Ignite: Hammerblow",
        "Ignite Stage 3",
        "Bring the chain home. From Link 5, every critical hit takes 20% of the full cooldown off all Ignite and Combo skills."
      ]
    ]
  }
};
