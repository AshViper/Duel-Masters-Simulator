---
tags: [codemap, generated]
generated: 2026-11-30
---
# src/core/engine/engine.ts（5122行）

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
- L1910 `stackFromBattle`
- L1941 `execCommandUnseal`
- L1971 `sealCard`
- L1986 `afterSealRemoved`
- L2002 `crossGear`
- L2009 `godLinkHeads`
- L2022 `linkGod`
- L2032 `checkForcedAttack`
- L2037 `execLeave`
- L2345 `payCandidates`
- L2386 `execEffect`
- L3784 `useFree`
- L3802 `playFree`
- L3827 `execMove`
- L3894 `popTop`
- L3913 `faceUpShields`
- L3919 `removeFromShield`
- L3937 `placeOnShield`
- L3961 `putUnder`
- L3978 `setTapped`
- L3986 `moveTo`
- L3995 `putIntoBattle`
- L4015 `lookAtTop`
- L4120 `awakenLink`
- L4151 `unlink`
- L4173 `removeOwnSeals`
- L4202 `soulRaid`
- L4234 `withTargets`
- L4369 `abilityTasks`
- L4383 `triggerFrom`
- L4430 `triggerOthers`
- L4438 `whoMatches`
- L4443 `emit`
- L4695 `random`
- L4701 `shuffle`
- L4716 `topOfDeck`
- L4721 `draw`
- L4751 `deckToGrave`
- L4758 `moveCard`
- L4913 `deckLockedBy`
- L4918 `checkStateBased`
- L4961 `gameOver`
- L4981 `sendUnderToDeckBottom`
- L4996 `avertLossFromHand`
- L5013 `avertLossDestroySelf`
- L5044 `avertLossDestroyOwn`
- L5069 `avertLossUnder`
- L5085 `avertLoss`
- L5110 `name`
- L5118 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:251 · CROSS:253 · HYPERIZE:266 · CONCEDE:275 · MANUAL_MOVE:278 · MANUAL_TAP:289 · MANUAL_DRAW:294 · MANUAL_SHUFFLE:299 · MANUAL_POWER:304 · MANUAL_LOG:309 · NEXT_PHASE:319 · END_TURN:322 · CHARGE_MANA:325 · PLAY_CARD:327 · ATTACK:330 · TAP_ABILITY:332

### runPhase
start:414 · draw:464 · end:474

### exec
phase:1018 · turnSwitch:1022 · effect:1026 · denyTriggers:1042 · confirmOptional:1062 · castSpell:1077 · spellToGrave:1092 · enterBattle:1165 · leave:1409 · commandUnseal:1412 · attackSwap:1415 · attackSwapOrder:1418 · pickTrigger:1431 · abilityEnd:1434 · kirifudash:1437 · attackEnd:1452 · linkRelease:1477 · hyperize:1495 · blockStep:1516 · attackResolve:1536 · battle:1560 · battleWon:1628 · beforeBreak:1632 · breakShields:1640 · shieldTrigger:1761 · orderShieldTriggers:1764

### execLeave
stay:2140 · shedUnder:2142 · underToDeckBottom:2157 · unflip:2167 · shedTop:2176 · seal:2188 · escape:2197 · destroySelf:2207 · faceUpShieldToGrave:2210 · avertCost:2228 · payCards:2261 · destroyOther:2291

### execEffect
draw:2393 · addManaFromDeck:2416 · addShieldFromDeck:2418 · choose:2420 · nextSummonDiscount:2425 · markUsed:2429 · deckTopTo:2432 · revealUntilSameCost:2471 · discardRandom:2492 · destroyDuplicates:2522 · seal:2540 · discardUnder:2544 · optional:2605 · opponentMay:2608 · sBack:2612 · ifChosen:2622 · repeat:2627 · chooseDest:2642 · revealTopAll:2661 · revealUntil:2688 · attachGear:2720 · buzzRenda:2750 · upToTimes:2779 · magibomber:2789 · manual:2821 · extraTurn:2833 · skipRestOfTurn:2837 · useOnce:2846 · zoneGate:2851 · dSwitchFlip:2853 · winGame:2859 · breakShields:2863 · selfAction:2866 · turnStatic:2917 · playFree:2935 · flipSelf:2939 · destroyTopCard:2959 · splitFate:2974 · castSelfTwin:3005 · castOwnTwin:3010 · atTurnEnd:3028 · useAbilityOf:3041 · godLink:3074 · godUnlink:3089 · swapGraveMana:3107 · shieldForce:3116 · dynamo:3132 · shieldPlus:3142 · handPlay:3184 · revealTopUse:3214 · ninjaChange:3245 · grSummon:3264 · afterAttack:3275 · chooseNumber:3283 · lookAtHand:3293 · tapOrUntap:3298 · fight:3316 · fightPair:3324 · gachinko:3361 · conditional:3381 · chooseOne:3386 · lookAtTop:3409 · powerMod:3411 · grantKeyword:3429 · move:3449 · bounce:3452 · toHand:3453 · shieldToHand:3454 · graveyardToHand:3455 · toMana:3456 · toGraveyard:3457 · toShield:3458 · toDeckBottom:3459 · toDeckTop:3460 · putIntoBattle:3461 · destroy:3463 · tap:3467 · untap:3469 · putSelfIntoBattle:3476 · shuffleDeck:3483 · graveToDeckBottom:3490 · keepOneEachToDeck:3513 · graveyardToDeck:3558 · refreshHandShields:3588 · underOrShieldPile:3619 · peekTopUse:3667 · revealTopCard:3702 · playRevealed:3724 · soulRaid:3738 · removeOwnSeals:3740 · awakenLink:3742 · shieldGamble:3745 · playFromHandFree:3765

### execMove
battle:3847 · under:3855 · deckTop:3858 · deckBottom:3870 · shieldTop:3872

### emit
CARD_DRAWN:4448 · CREATURE_SUMMONED:4453 · CREATURE_DESTROYED:4528 · CARD_MOVED:4553 · CREATURE_LEFT:4567 · ATTACK_DECLARED:4578 · CREATURE_TAPPED:4588 · SHIELD_LEFT:4595 · UNDER_LEFT:4607 · CARD_TARGETED:4614 · BLOCKED:4617 · BATTLE_WON:4622 · TURN_STARTED:4635 · TURN_ENDED:4638 · BROKE_SHIELDS:4641 · SHIELD_BROKEN:4645 · SHIELD_ADDED:4650 · CARD_DISCARDED:4654 · CARD_PLAYED:4672 · SPELL_CAST:4679

