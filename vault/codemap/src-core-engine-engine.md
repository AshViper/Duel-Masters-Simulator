---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5129行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L102 **export** interface `ApplyResult`
- L107 **export** fn `applyAction`
- L119 **export** class `IllegalAction`
- L121 interface `Response`
- L173 fn `describeTrigger`
- L183 fn `bindSubjectFilters`
- L209 fn `bindCondition`
- L216 fn `bindEvent`
- L234 **export** class `Ctx`

## メソッド

- L247 `handle`
- L352 `manualMoveByRule`
- L386 `manual`
- L394 `nextPhase`
- L401 `enterPhase`
- L407 `runPhase`
- L511 `turnSwitch`
- L549 `chargeMana`
- L562 `playCard`
- L654 `playAlt`
- L669 `payAlt`
- L729 `battleBonus`
- L743 `attack`
- L769 `respond`
- L792 `run`
- L813 `insertFront`
- L817 `flushTriggers`
- L838 `offerHandTriggers`
- L884 `pickManaToUntap`
- L900 `gateCandidates`
- L907 `gateReady`
- L917 `fireZoneGates`
- L933 `execZoneGate`
- L976 `addTrigger`
- L981 `execPickTrigger`
- L1004 `takeResponse`
- L1010 `effectTasks`
- L1015 `exec`
- L1783 `execShieldTrigger`
- L1828 `spellTriggerGranted`
- L1835 `conditionalTrigger`
- L1841 `execAttackSwap`
- L1911 `stackFromBattle`
- L1942 `execCommandUnseal`
- L1972 `sealCard`
- L1987 `afterSealRemoved`
- L2003 `crossGear`
- L2010 `godLinkHeads`
- L2023 `linkGod`
- L2033 `checkForcedAttack`
- L2038 `execLeave`
- L2346 `payCandidates`
- L2387 `execEffect`
- L3791 `useFree`
- L3809 `playFree`
- L3834 `execMove`
- L3901 `popTop`
- L3920 `faceUpShields`
- L3926 `removeFromShield`
- L3944 `placeOnShield`
- L3968 `putUnder`
- L3985 `setTapped`
- L3993 `moveTo`
- L4002 `putIntoBattle`
- L4022 `lookAtTop`
- L4127 `awakenLink`
- L4158 `unlink`
- L4180 `removeOwnSeals`
- L4209 `soulRaid`
- L4241 `withTargets`
- L4376 `abilityTasks`
- L4390 `triggerFrom`
- L4437 `triggerOthers`
- L4445 `whoMatches`
- L4450 `emit`
- L4702 `random`
- L4708 `shuffle`
- L4723 `topOfDeck`
- L4728 `draw`
- L4758 `deckToGrave`
- L4765 `moveCard`
- L4920 `deckLockedBy`
- L4925 `checkStateBased`
- L4968 `gameOver`
- L4988 `sendUnderToDeckBottom`
- L5003 `avertLossFromHand`
- L5020 `avertLossDestroySelf`
- L5051 `avertLossDestroyOwn`
- L5076 `avertLossUnder`
- L5092 `avertLoss`
- L5117 `name`
- L5125 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:251 · CROSS:253 · HYPERIZE:266 · CONCEDE:275 · MANUAL_MOVE:278 · MANUAL_TAP:289 · MANUAL_DRAW:294 · MANUAL_SHUFFLE:299 · MANUAL_POWER:304 · MANUAL_LOG:309 · NEXT_PHASE:319 · END_TURN:322 · CHARGE_MANA:325 · PLAY_CARD:327 · ATTACK:330 · TAP_ABILITY:332

### runPhase
start:414 · draw:464 · end:474

### exec
phase:1018 · turnSwitch:1022 · effect:1026 · denyTriggers:1042 · confirmOptional:1062 · castSpell:1077 · spellToGrave:1092 · enterBattle:1165 · leave:1409 · commandUnseal:1412 · attackSwap:1415 · attackSwapOrder:1418 · pickTrigger:1431 · abilityEnd:1434 · kirifudash:1437 · attackEnd:1452 · linkRelease:1477 · hyperize:1495 · blockStep:1516 · attackResolve:1536 · battle:1560 · battleWon:1628 · beforeBreak:1632 · breakShields:1640 · shieldTrigger:1761 · orderShieldTriggers:1764

### execLeave
stay:2141 · shedUnder:2143 · underToDeckBottom:2158 · unflip:2168 · shedTop:2177 · seal:2189 · escape:2198 · destroySelf:2208 · faceUpShieldToGrave:2211 · avertCost:2229 · payCards:2262 · destroyOther:2292

### execEffect
draw:2394 · addManaFromDeck:2417 · addShieldFromDeck:2419 · choose:2421 · nextSummonDiscount:2426 · markUsed:2430 · deckTopTo:2433 · revealUntilSameCost:2472 · discardRandom:2493 · destroyDuplicates:2523 · seal:2541 · discardUnder:2545 · optional:2606 · opponentMay:2609 · sBack:2613 · ifChosen:2623 · repeat:2628 · chooseDest:2643 · revealTopAll:2662 · revealUntil:2689 · attachGear:2721 · buzzRenda:2751 · upToTimes:2780 · magibomber:2790 · manual:2822 · extraTurn:2834 · skipRestOfTurn:2838 · useOnce:2847 · zoneGate:2852 · dSwitchFlip:2854 · winGame:2860 · breakShields:2864 · selfAction:2867 · turnStatic:2918 · playFree:2936 · flipSelf:2940 · destroyTopCard:2960 · splitFate:2975 · castSelfTwin:3006 · castOwnTwin:3011 · atTurnEnd:3029 · useAbilityOf:3042 · godLink:3075 · godUnlink:3090 · swapGraveMana:3108 · shieldForce:3117 · dynamo:3133 · shieldPlus:3143 · handPlay:3185 · revealTopUse:3215 · ninjaChange:3246 · grSummon:3265 · afterAttack:3276 · chooseNumber:3284 · lookAtHand:3294 · tapOrUntap:3299 · fight:3317 · fightPair:3325 · gachinko:3362 · flipShieldFace:3382 · conditional:3388 · chooseOne:3393 · lookAtTop:3416 · powerMod:3418 · grantKeyword:3436 · move:3456 · bounce:3459 · toHand:3460 · shieldToHand:3461 · graveyardToHand:3462 · toMana:3463 · toGraveyard:3464 · toShield:3465 · toDeckBottom:3466 · toDeckTop:3467 · putIntoBattle:3468 · destroy:3470 · tap:3474 · untap:3476 · putSelfIntoBattle:3483 · shuffleDeck:3490 · graveToDeckBottom:3497 · keepOneEachToDeck:3520 · graveyardToDeck:3565 · refreshHandShields:3595 · underOrShieldPile:3626 · peekTopUse:3674 · revealTopCard:3709 · playRevealed:3731 · soulRaid:3745 · removeOwnSeals:3747 · awakenLink:3749 · shieldGamble:3752 · playFromHandFree:3772

### execMove
battle:3854 · under:3862 · deckTop:3865 · deckBottom:3877 · shieldTop:3879

### emit
CARD_DRAWN:4455 · CREATURE_SUMMONED:4460 · CREATURE_DESTROYED:4535 · CARD_MOVED:4560 · CREATURE_LEFT:4574 · ATTACK_DECLARED:4585 · CREATURE_TAPPED:4595 · SHIELD_LEFT:4602 · UNDER_LEFT:4614 · CARD_TARGETED:4621 · BLOCKED:4624 · BATTLE_WON:4629 · TURN_STARTED:4642 · TURN_ENDED:4645 · BROKE_SHIELDS:4648 · SHIELD_BROKEN:4652 · SHIELD_ADDED:4657 · CARD_DISCARDED:4661 · CARD_PLAYED:4679 · SPELL_CAST:4686

