---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/engine/engine.ts（5822行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L107 **export** interface `ApplyResult`
- L112 **export** fn `applyAction`
- L124 **export** class `IllegalAction`
- L126 interface `Response`
- L181 **export** fn `describeTrigger`
- L191 **export** interface `PendingEffectItem`
- L203 **export** fn `pendingEffectList`
- L229 fn `bindSubjectFilters`
- L255 fn `bindCondition`
- L262 fn `bindEvent`
- L283 **export** class `Ctx`
- L5817 **export** fn `cancelableSource`

## メソッド

- L296 `handle`
- L411 `manualMoveByRule`
- L451 `manual`
- L459 `nextPhase`
- L466 `enterPhase`
- L472 `runPhase`
- L576 `turnSwitch`
- L615 `chargeMana`
- L628 `playCard`
- L723 `playAlt`
- L738 `payAlt`
- L801 `battleBonus`
- L815 `attack`
- L841 `respond`
- L864 `run`
- L900 `insertFront`
- L904 `flushTriggers`
- L925 `offerHandTriggers`
- L973 `pickManaToUntap`
- L989 `gateCandidates`
- L996 `gateReady`
- L1006 `fireZoneGates`
- L1022 `execZoneGate`
- L1065 `addTrigger`
- L1070 `execPickTrigger`
- L1096 `takeResponse`
- L1102 `effectTasks`
- L1107 `exec`
- L2017 `execShieldTrigger`
- L2071 `spellTriggerGranted`
- L2078 `chosenCount`
- L2085 `conditionalTrigger`
- L2092 `execAttackSwap`
- L2172 `carryAttackCount`
- L2181 `stackFromBattle`
- L2212 `execCommandUnseal`
- L2269 `finalField`
- L2275 `sealsLocked`
- L2283 `sealCard`
- L2302 `afterSealRemoved`
- L2329 `crossGear`
- L2336 `godLinkHeads`
- L2352 `linkGod`
- L2362 `checkForcedAttack`
- L2367 `execLeave`
- L2712 `payCandidates`
- L2755 `execEffect`
- L4259 `useFree`
- L4306 `playFree`
- L4336 `execMove`
- L4418 `popTop`
- L4437 `faceUpShields`
- L4443 `removeFromShield`
- L4461 `placeOnShield`
- L4485 `putUnder`
- L4503 `underPlaced`
- L4509 `fireHyperspatialTriggers`
- L4524 `setTapped`
- L4532 `moveTo`
- L4542 `putEvolutionFree`
- L4589 `evolveTask`
- L4593 `putIntoBattle`
- L4615 `lookAtTop`
- L4746 `awakenLink`
- L4778 `unlink`
- L4800 `removeOwnSeals`
- L4835 `soulRaid`
- L4868 `withTargets`
- L5006 `abilityTasks`
- L5021 `fireElementEntered`
- L5031 `triggerFrom`
- L5086 `addSimultaneousSubject`
- L5097 `triggerOthers`
- L5105 `whoMatches`
- L5110 `emit`
- L5369 `random`
- L5375 `shuffle`
- L5390 `topOfDeck`
- L5395 `draw`
- L5428 `deckToGrave`
- L5435 `moveCard`
- L5606 `deckLockedBy`
- L5611 `checkStateBased`
- L5654 `gameOver`
- L5674 `sendUnderToDeckBottom`
- L5689 `avertLossFromHand`
- L5706 `avertLossDestroySelf`
- L5737 `avertLossDestroyOwn`
- L5762 `avertLossUnder`
- L5778 `avertLoss`
- L5803 `name`
- L5811 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1307 · leave:1599 · commandUnseal:1602 · attackSwap:1605 · attackSwapOrder:1608 · pickTrigger:1621 · stepTrigger:1624 · abilityEnd:1649 · kirifudash:1652 · attackEnd:1667 · linkRelease:1692 · hyperize:1710 · blockStep:1731 · attackResolve:1751 · battle:1775 · battleWon:1843 · beforeBreak:1847 · breakShields:1855 · shieldTrigger:1995 · orderShieldTriggers:1998

### execLeave
stay:2470 · millCheck:2472 · shedUnder:2484 · underToDeckBottom:2499 · unflip:2509 · shedTop:2518 · seal:2530 · escape:2539 · destroySelf:2549 · shieldToGrave:2552 · forbiddenCores:2567 · faceUpShieldToGrave:2577 · avertCost:2595 · payCards:2628 · destroyOther:2658

### execEffect
draw:2762 · addManaFromDeck:2785 · addShieldFromDeck:2787 · choose:2789 · nextSummonDiscount:2794 · markUsed:2798 · deckTopTo:2803 · revealUntilSameCost:2842 · discardRandom:2863 · destroyDuplicates:2893 · seal:2911 · discardUnder:2915 · optional:2976 · opponentMay:2986 · sBack:2990 · ifChosen:3001 · repeat:3006 · chooseDest:3029 · revealTopAll:3048 · revealUntil:3075 · attachGear:3113 · buzzRenda:3143 · upToTimes:3172 · magibomber:3182 · manual:3214 · extraTurn:3226 · skipRestOfTurn:3230 · chooseName:3239 · useOnce:3259 · zoneGate:3264 · dSwitchFlip:3266 · winGame:3272 · breakShields:3276 · selfAction:3279 · turnStatic:3336 · playFree:3354 · cancelAttack:3371 · flipSelf:3378 · destroyTopCard:3399 · splitFate:3414 · castSelfTwin:3445 · castOwnTwin:3450 · atTurnEnd:3469 · useAbilityOf:3482 · godLink:3515 · godUnlink:3530 · swapGraveMana:3548 · shieldForce:3557 · dynamo:3573 · shieldPlus:3583 · handPlay:3625 · revealTopUse:3656 · ninjaChange:3687 · payMana:3707 · grSummon:3717 · afterAttack:3728 · chooseNumber:3736 · lookAtHand:3746 · tapOrUntap:3751 · fight:3769 · fightPair:3777 · gachinko:3814 · flipShieldFace:3834 · conditional:3840 · chooseOne:3845 · lookAtTop:3868 · powerMod:3870 · grantKeyword:3888 · move:3908 · bounce:3911 · toHand:3912 · shieldToHand:3913 · graveyardToHand:3914 · toMana:3915 · toGraveyard:3916 · toShield:3917 · toDeckBottom:3918 · toDeckTop:3919 · putIntoBattle:3920 · destroy:3922 · tap:3926 · untap:3928 · putSelfIntoBattle:3935 · warpSummon:3942 · shuffleDeck:3954 · graveToDeckBottom:3961 · keepOneEachToDeck:3984 · graveyardToDeck:4029 · refreshHandShields:4059 · underOrShieldPile:4090 · peekTopUse:4138 · revealTopCard:4173 · playRevealed:4194 · soulRaid:4213 · removeOwnSeals:4215 · awakenLink:4217 · shieldGamble:4220 · playFromHandFree:4240

### execMove
battle:4367 · under:4379 · deckTop:4382 · deckBottom:4394 · shieldTop:4396

### emit
CARD_DRAWN:5116 · CREATURE_SUMMONED:5121 · CREATURE_DESTROYED:5197 · CARD_MOVED:5222 · CREATURE_LEFT:5240 · ATTACK_DECLARED:5252 · CREATURE_TAPPED:5262 · SHIELD_LEFT:5269 · UNDER_LEFT:5281 · CARD_TARGETED:5288 · BLOCKED:5291 · BATTLE_WON:5296 · TURN_STARTED:5309 · TURN_ENDED:5312 · BROKE_SHIELDS:5315 · SHIELD_BROKEN:5319 · SHIELD_ADDED:5324 · CARD_DISCARDED:5328 · CARD_PLAYED:5346 · SPELL_CAST:5353

