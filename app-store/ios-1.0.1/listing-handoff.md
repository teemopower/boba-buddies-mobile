# Boba Buddies iOS 1.0.1: App Store Listing Handoff

Dec 23, 2026 · @Jimmy

## Summary

Ship version 1.0.1 of Boba Buddies (App Store ID 6839535124, bundle com.adaptationapps.bobabuddies) with the new name, subtitle, keywords and category below. These four fields only change with a new version, so they ride along with the build that carries Jimmy’s small app changes.

Why: the app converts well (about 1 in 7 downloaders buys a pet), but almost nobody finds it. In US App Store search it ranks #1 only for its own name and is outside the top 25 for every pet term. The current name has no search words, and Apple Ads even suggested coffee keywords for it, because “Boba” reads as bubble tea.

| Field | Now | 1.0.1 |
| --- | --- | --- |
| App name (30) | Boba Buddies | Boba Buddies: Cute Virtual Pet |
| Subtitle (30) | Feed, play & grow pocket pets | Feed & Grow Kawaii Pocket Pals |
| Keywords (100) | virtual pet,pocket pet,pet game,… (repeats “pet” 5 times) | game,digital,simulator,care,hatch,egg,tiny,axolotl,mochi,kids,girls,animal,raise,cozy,mini,offline |
| Category | Entertainment | Games: Simulation + Casual |
| Description | Story-first, no parent message up top | Parent-first opening (full text below) |

Already done (no action needed): Family Sharing is on for all 9 in-app purchases (Dec 23, 2026). An Apple Ads campaign is running through Jan 5, 2027.

## Exact metadata (English, U.S.)

Enter these exactly in App Store Connect. Apple indexes only the name, subtitle and keyword field for search, and it combines words across all three. So each word appears once, and the three fields together cover the pet searches below.

**App name** (30/30, App Information):

```
Boba Buddies: Cute Virtual Pet
```

**Subtitle** (30/30, App Information):

```
Feed & Grow Kawaii Pocket Pals
```

**Keywords** (98/100, version page; commas, no spaces):

```
game,digital,simulator,care,hatch,egg,tiny,axolotl,mochi,kids,girls,animal,raise,cozy,mini,offline
```

**Category** (App Information): Primary **Games**, subcategories **Simulation** and **Casual**. No secondary category needed.

### What the words cover

| Search phrase | Where it comes from | Competition (US, Dec 23) |
| --- | --- | --- |
| kawaii pet | subtitle + name | Winnable: #1 has 136 ratings, 4 of top 10 under 500 |
| tiny pet, hatch pet | keywords + name | Winnable: 4 of top 10 under 500 |
| cute pet | name | Winnable: 2 of top 10 under 500 |
| pocket pet, kawaii games | subtitle + name/keywords | Mixed; 2-dot popularity in Apple Ads |
| virtual pet, digital pet, pet simulator, pet care game, cute virtual pet | name + keywords | Owned by apps with 1k–400k ratings; covered for long-term growth and Apple Ads relevance |
| axolotl, mochi, pet egg, raise a pet, cozy game, mini games, games for girls/kids | keywords + name | Low volume, cheap long tail |

Rules for these fields:

- No other brand names anywhere in the metadata (no “Tamagotchi”, “Pou”, “Sanrio”). Apple rejects it.
- Don’t repeat a word already in the name or subtitle in the keyword field, and don’t add plurals of words already there. It wastes characters.
- Keep “Boba Buddies” first in the name so existing brand searches still find it.

## Description, promotional text and What’s New

The description isn’t indexed for iOS search, so it’s written to convert. Apple shows about the first 3 lines before “more”, and Apple Ads can’t reach children under 13, so those lines speak to the parent who decides and pays. Every feature claim below comes from the current live listing; if the 1.0.1 build changes a feature (for example the care reminders), update the matching line.

**Description** (paste as is):

```
A cute virtual pet with no ads, no account and no internet needed. Just a tiny friend to feed, play with and watch grow.

Boba Buddies is a cozy pocket pet game where ten adorable pals move into your phone. Start with Momo, a sleepy mochi blob, and Kiki, a hyper little fox kit. Both are free. When you're ready for more company, eight more buddies are waiting to be adopted, from Boba the dreamy axolotl to Hana the sakura fawn.

CARE FOR YOUR PET
• Feed them, give them drinks, play together, tuck them in for naps, and keep them clean and healthy
• Check in through the day, morning, lunch and dinner, and your buddies greet you with happy wiggles and cheers
• Forget them too long and you might get a dramatic (very cute) tantrum

WATCH THEM GROW
• Every pal grows up: egg, baby, child, teen, adult
• Take great care of them and they may grow into a sparkly adult form

PLAY MINI-GAMES
• Catch the Star, Memory Match and Jump!
• Earn coins and spend them on treats, toys and cozy room themes

COLLECT ALL 10 BUDDIES
• Ten pals, each with their own personality and moods
• Momo and Kiki are free. Adopt the other eight one at a time, or all at once
• Purchases work with Family Sharing, so one purchase covers the whole family

MADE TO BE SIMPLE AND SAFE
• No ads, ever
• No account or sign-up
• Plays fully offline, even in airplane mode. Everything stays on your device
• Optional care reminders, and music and sounds you can mute anytime

Adopt your first pal and say hello to Momo. He's been waiting for you.
```

**Promotional text** (170 max; can be changed any time without a new version, and it shows above the description):

```
No ads. No account. Plays offline. Hatch a cute pet, feed it, play mini-games and collect all 10 buddies. One purchase covers the whole family.
```

**What’s New in 1.0.1** (fill in Jimmy’s own changes on the first line):

```
• [Jimmy's changes in this version]
• Pet purchases now work with Family Sharing
• Small fixes and polish
```

## Screenshots and product page

The first 3 iPhone screenshots matter most: they show in search results and in the running Apple Ads campaign before anyone opens the page. Each one gets one short caption in big type over a real in-game screen.

| Slot | Show | Caption |
| --- | --- | --- |
| 1 | A buddy close up, happy, in a cozy room | Your cute virtual pet |
| 2 | Feeding or bath screen with the care buttons | Feed, bathe & tuck them in |
| 3 | The growth stages, egg to sparkly adult | Watch them grow up |
| 4 | A mini-game mid-play | Play 3 mini-games |
| 5 | All 10 buddies side by side | Collect all 10 buddies |
| 6 | A calm screen with a badge row | No ads. No account. Offline. |

- Sizes: at least the 6.9-inch iPhone set and the 13-inch iPad set, since the app runs on iPad.
- Keep the art and colours the game already uses. No characters or brands from other games.
- Optional: a 15–30 second app preview video of slots 1–5 in motion. It autoplays in search results and usually lifts installs.
- The icon stays as it is; it’s recognisable and matches the name.

## Submission steps and after-launch checks

1. Build Jimmy’s app changes and upload a new build as version **1.0.1** (only 1.0.0 builds exist in TestFlight now).
2. In App Store Connect, add iOS version 1.0.1 and attach the new build.
3. App Information: set the new name, subtitle and category (Games: Simulation + Casual).
4. Version page: paste the keywords, description, promotional text and What’s New; upload the new screenshots.
5. Leave in-app purchases alone. All 9 are approved and Family Sharing is already on (it can’t be turned off).
6. Submit for review. Version metadata changes usually clear review in 1–2 days.

- [ ] Name, subtitle, keywords and category entered exactly as above
- [ ] Character counts confirmed in App Store Connect (30 / 30 / 98)
- [ ] Description lines match what the 1.0.1 build actually does
- [ ] No other brand names in any field or screenshot
- [ ] 1.0.1 submitted

**About 2 weeks after release:** run a Store Search Audit (SSA) on Boba Buddies: check its US rank for kawaii pet, cute pet, tiny pet, hatch pet, pocket pet and virtual pet, and compare product page conversion with the 2.1% baseline (last 30 days to Dec 21: 585 impressions, 26 page views, 9 downloads). Listing changes after that need Jimmy’s OK.
