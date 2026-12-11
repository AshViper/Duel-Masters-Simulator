---
tags: [codemap, generated]
generated: 2026-12-11
---
# src/core/engine/engine.ts（5992行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L110 **export** interface `ApplyResult`
- L115 **export** fn `applyAction`
- L127 **export** class `IllegalAction`
- L129 interface `Response`
- L184 **export** fn `describeTrigger`
- L194 **export** interface `PendingEffectItem`
- L206 **export** fn `pendingEffectList`
- L232 fn `civAssignable`
- L249 fn `bindSubjectFilters`
- L275 fn `bindCondition`
- L282 fn `bindEvent`
- L303 **export** class `Ctx`
- L5987 **export** fn `cancelableSource`

## メソッド

- L316 `handle`
- L431 `manualMoveByRule`
- L471 `manual`
- L479 `nextPhase`
- L486 `enterPhase`
- L492 `runPhase`
- L596 `turnSwitch`
- L635 `chargeMana`
- L648 `playCard`
- L743 `playAlt`
- L758 `payAlt`
- L821 `battleBonus`
- L835 `attack`
- L861 `respond`
- L884 `run`
- L920 `insertFront`
- L924 `flushTriggers`
- L945 `offerHandTriggers`
- L993 `pickManaToUntap`
- L1009 `gateCandidates`
- L1016 `gateReady`
- L1026 `fireZoneGates`
- L1042 `execZoneGate`
- L1085 `addTrigger`
- L1090 `execPickTrigger`
- L1116 `takeResponse`
- L1122 `effectTasks`
- L1127 `exec`
- L2037 `hasShieldTrigger`
- L2042 `execShieldTrigger`
- L2096 `spellTriggerGranted`
- L2103 `chosenCount`
- L2110 `conditionalTrigger`
- L2118 `execAttackSwap`
- L2199 `carryAttackCount`
- L2208 `stackFromBattle`
- L2239 `execCommandUnseal`
- L2296 `finalField`
- L2302 `sealsLocked`
- L2310 `sealCard`
- L2329 `afterSealRemoved`
- L2356 `crossGear`
- L2363 `godLinkHeads`
- L2379 `linkGod`
- L2389 `checkForcedAttack`
- L2394 `execLeave`
- L2739 `payCandidates`
- L2782 `execEffect`
- L4378 `useFree`
- L4425 `playFree`
- L4455 `execMove`
- L4570 `popTop`
- L4589 `faceUpShields`
- L4595 `removeFromShield`
- L4613 `placeOnShield`
- L4637 `putUnder`
- L4655 `underPlaced`
- L4661 `fireHyperspatialTriggers`
- L4676 `setTapped`
- L4684 `moveTo`
- L4694 `putEvolutionFree`
- L4741 `evolveTask`
- L4745 `putIntoBattle`
- L4767 `lookAtTop`
- L4913 `awakenLink`
- L4945 `unlink`
- L4967 `removeOwnSeals`
- L5002 `soulRaid`
- L5035 `withTargets`
- L5173 `abilityTasks`
- L5188 `fireElementEntered`
- L5198 `triggerFrom`
- L5253 `addSimultaneousSubject`
- L5264 `triggerOthers`
- L5272 `whoMatches`
- L5277 `emit`
- L5536 `random`
- L5542 `shuffle`
- L5557 `topOfDeck`
- L5562 `draw`
- L5595 `deckToGrave`
- L5602 `moveCard`
- L5774 `deckLockedBy`
- L5779 `checkStateBased`
- L5824 `gameOver`
- L5844 `sendUnderToDeckBottom`
- L5859 `avertLossFromHand`
- L5876 `avertLossDestroySelf`
- L5907 `avertLossDestroyOwn`
- L5932 `avertLossUnder`
- L5948 `avertLoss`
- L5973 `name`
- L5981 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:320 · CROSS:322 · HYPERIZE:335 · CANCEL_EFFECT:344 · CONCEDE:354 · MANUAL_MOVE:357 · MANUAL_TAP:368 · MANUAL_DRAW:373 · MANUAL_SHUFFLE:378 · MANUAL_POWER:383 · MANUAL_LOG:388 · NEXT_PHASE:398 · END_TURN:401 · CHARGE_MANA:404 · PLAY_CARD:406 · ATTACK:409 · TAP_ABILITY:411

### runPhase
start:499 · draw:549 · end:559

### exec
phase:1130 · turnSwitch:1134 · effect:1138 · denyTriggers:1157 · confirmOptional:1177 · castSpell:1194 · spellToGrave:1213 · enterBattle:1327 · leave:1619 · commandUnseal:1622 · attackSwap:1625 · attackSwapOrder:1628 · pickTrigger:1641 · stepTrigger:1644 · abilityEnd:1669 · kirifudash:1672 · attackEnd:1687 · linkRelease:1712 · hyperize:1730 · blockStep:1751 · attackResolve:1771 · battle:1795 · battleWon:1863 · beforeBreak:1867 · breakShields:1875 · shieldTrigger:2014 · orderShieldTriggers:2017

### execLeave
stay:2497 · millCheck:2499 · shedUnder:2511 · underToDeckBottom:2526 · unflip:2536 · shedTop:2545 · seal:2557 · escape:2566 · destroySelf:2576 · shieldToGrave:2579 · forbiddenCores:2594 · faceUpShieldToGrave:2604 · avertCost:2622 · payCards:2655 · destroyOther:2685

### execEffect
draw:2789 · addManaFromDeck:2812 · addShieldFromDeck:2814 · choose:2816 · nextSummonDiscount:2821 · markUsed:2825 · deckTopTo:2830 · revealUntilSameCost:2869 · discardRandom:2890 · destroyDuplicates:2920 · seal:2938 · discardUnder:2942 · optional:3003 · opponentMay:3013 · sBack:3017 · ifChosen:3028 · repeat:3033 · chooseDest:3056 · revealTopAll:3075 · revealUntil:3102 · attachGear:3140 · buzzRenda:3170 · upToTimes:3199 · magibomber:3209 · manual:3241 · extraTurn:3253 · skipRestOfTurn:3257 · chooseName:3266 · useOnce:3286 · zoneGate:3291 · dSwitchFlip:3293 · winGame:3299 · breakShields:3303 · selfAction:3306 · turnStatic:3363 · playFree:3381 · cancelAttack:3398 · flipSelf:3405 · destroyTopCard:3426 · splitFate:3441 · castSelfTwin:3472 · castOwnTwin:3477 · atTurnEnd:3496 · useAbilityOf:3509 · godLink:3542 · godUnlink:3557 · swapGraveMana:3575 · shieldForce:3584 · dynamo:3600 · shieldPlus:3610 · handPlay:3652 · revealTopUse:3683 · ninjaChange:3772 · payMana:3792 · grSummon:3802 · afterAttack:3813 · chooseNumber:3821 · lookAtHand:3831 · tapOrUntap:3836 · fight:3854 · fightPair:3862 · gachinko:3899 · flipShieldFace:3919 · conditional:3925 · chooseOne:3930 · lookAtTop:3953 · mekuraidDone:3955 · powerMod:3961 · grantKeyword:3979 · move:3999 · bounce:4002 · toHand:4003 · shieldToHand:4004 · graveyardToHand:4005 · toMana:4006 · toGraveyard:4007 · toShield:4008 · toDeckBottom:4009 · toDeckTop:4010 · putIntoBattle:4011 · destroy:4013 · tap:4017 · untap:4019 · putSelfIntoBattle:4026 · warpSummon:4033 · shuffleDeck:4045 · graveToDeckBottom:4052 · keepOneEachToDeck:4075 · graveyardToDeck:4120 · refreshHandShields:4150 · underOrShieldPile:4181 · peekTopUse:4229 · revealTopCard:4264 · playRevealed:4309 · soulRaid:4332 · removeOwnSeals:4334 · awakenLink:4336 · shieldGamble:4339 · playFromHandFree:4359

### execMove
battle:4500 · under:4512 · deckTop:4515 · deckBottom:4527 · shieldTop:4529

### emit
CARD_DRAWN:5283 · CREATURE_SUMMONED:5288 · CREATURE_DESTROYED:5364 · CARD_MOVED:5389 · CREATURE_LEFT:5407 · ATTACK_DECLARED:5419 · CREATURE_TAPPED:5429 · SHIELD_LEFT:5436 · UNDER_LEFT:5448 · CARD_TARGETED:5455 · BLOCKED:5458 · BATTLE_WON:5463 · TURN_STARTED:5476 · TURN_ENDED:5479 · BROKE_SHIELDS:5482 · SHIELD_BROKEN:5486 · SHIELD_ADDED:5491 · CARD_DISCARDED:5495 · CARD_PLAYED:5513 · SPELL_CAST:5520

