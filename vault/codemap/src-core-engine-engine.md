---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/engine.ts（5711行）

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
- L5706 **export** fn `cancelableSource`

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
- L2012 `execShieldTrigger`
- L2066 `spellTriggerGranted`
- L2073 `chosenCount`
- L2080 `conditionalTrigger`
- L2087 `execAttackSwap`
- L2169 `stackFromBattle`
- L2200 `execCommandUnseal`
- L2257 `finalField`
- L2263 `sealsLocked`
- L2271 `sealCard`
- L2290 `afterSealRemoved`
- L2313 `crossGear`
- L2320 `godLinkHeads`
- L2336 `linkGod`
- L2346 `checkForcedAttack`
- L2351 `execLeave`
- L2696 `payCandidates`
- L2739 `execEffect`
- L4225 `useFree`
- L4272 `playFree`
- L4302 `execMove`
- L4371 `popTop`
- L4390 `faceUpShields`
- L4396 `removeFromShield`
- L4414 `placeOnShield`
- L4438 `putUnder`
- L4455 `setTapped`
- L4463 `moveTo`
- L4473 `putEvolutionFree`
- L4520 `putIntoBattle`
- L4540 `lookAtTop`
- L4671 `awakenLink`
- L4702 `unlink`
- L4724 `removeOwnSeals`
- L4759 `soulRaid`
- L4791 `withTargets`
- L4929 `abilityTasks`
- L4943 `triggerFrom`
- L4991 `triggerOthers`
- L4999 `whoMatches`
- L5004 `emit`
- L5258 `random`
- L5264 `shuffle`
- L5279 `topOfDeck`
- L5284 `draw`
- L5317 `deckToGrave`
- L5324 `moveCard`
- L5495 `deckLockedBy`
- L5500 `checkStateBased`
- L5543 `gameOver`
- L5563 `sendUnderToDeckBottom`
- L5578 `avertLossFromHand`
- L5595 `avertLossDestroySelf`
- L5626 `avertLossDestroyOwn`
- L5651 `avertLossUnder`
- L5667 `avertLoss`
- L5692 `name`
- L5700 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1306 · leave:1594 · commandUnseal:1597 · attackSwap:1600 · attackSwapOrder:1603 · pickTrigger:1616 · stepTrigger:1619 · abilityEnd:1644 · kirifudash:1647 · attackEnd:1662 · linkRelease:1687 · hyperize:1705 · blockStep:1726 · attackResolve:1746 · battle:1770 · battleWon:1838 · beforeBreak:1842 · breakShields:1850 · shieldTrigger:1990 · orderShieldTriggers:1993

### execLeave
stay:2454 · millCheck:2456 · shedUnder:2468 · underToDeckBottom:2483 · unflip:2493 · shedTop:2502 · seal:2514 · escape:2523 · destroySelf:2533 · shieldToGrave:2536 · forbiddenCores:2551 · faceUpShieldToGrave:2561 · avertCost:2579 · payCards:2612 · destroyOther:2642

### execEffect
draw:2746 · addManaFromDeck:2769 · addShieldFromDeck:2771 · choose:2773 · nextSummonDiscount:2778 · markUsed:2782 · deckTopTo:2787 · revealUntilSameCost:2826 · discardRandom:2847 · destroyDuplicates:2877 · seal:2895 · discardUnder:2899 · optional:2960 · opponentMay:2970 · sBack:2974 · ifChosen:2985 · repeat:2990 · chooseDest:3013 · revealTopAll:3032 · revealUntil:3059 · attachGear:3091 · buzzRenda:3121 · upToTimes:3150 · magibomber:3160 · manual:3192 · extraTurn:3204 · skipRestOfTurn:3208 · chooseName:3217 · useOnce:3237 · zoneGate:3242 · dSwitchFlip:3244 · winGame:3250 · breakShields:3254 · selfAction:3257 · turnStatic:3314 · playFree:3332 · cancelAttack:3349 · flipSelf:3356 · destroyTopCard:3376 · splitFate:3391 · castSelfTwin:3422 · castOwnTwin:3427 · atTurnEnd:3446 · useAbilityOf:3459 · godLink:3492 · godUnlink:3507 · swapGraveMana:3525 · shieldForce:3534 · dynamo:3550 · shieldPlus:3560 · handPlay:3602 · revealTopUse:3633 · ninjaChange:3664 · payMana:3684 · grSummon:3694 · afterAttack:3705 · chooseNumber:3713 · lookAtHand:3723 · tapOrUntap:3728 · fight:3746 · fightPair:3754 · gachinko:3791 · flipShieldFace:3811 · conditional:3817 · chooseOne:3822 · lookAtTop:3845 · powerMod:3847 · grantKeyword:3865 · move:3885 · bounce:3888 · toHand:3889 · shieldToHand:3890 · graveyardToHand:3891 · toMana:3892 · toGraveyard:3893 · toShield:3894 · toDeckBottom:3895 · toDeckTop:3896 · putIntoBattle:3897 · destroy:3899 · tap:3903 · untap:3905 · putSelfIntoBattle:3912 · shuffleDeck:3919 · graveToDeckBottom:3926 · keepOneEachToDeck:3949 · graveyardToDeck:3994 · refreshHandShields:4024 · underOrShieldPile:4055 · peekTopUse:4103 · revealTopCard:4138 · playRevealed:4160 · soulRaid:4179 · removeOwnSeals:4181 · awakenLink:4183 · shieldGamble:4186 · playFromHandFree:4206

### execMove
battle:4322 · under:4332 · deckTop:4335 · deckBottom:4347 · shieldTop:4349

### emit
CARD_DRAWN:5010 · CREATURE_SUMMONED:5015 · CREATURE_DESTROYED:5090 · CARD_MOVED:5115 · CREATURE_LEFT:5129 · ATTACK_DECLARED:5141 · CREATURE_TAPPED:5151 · SHIELD_LEFT:5158 · UNDER_LEFT:5170 · CARD_TARGETED:5177 · BLOCKED:5180 · BATTLE_WON:5185 · TURN_STARTED:5198 · TURN_ENDED:5201 · BROKE_SHIELDS:5204 · SHIELD_BROKEN:5208 · SHIELD_ADDED:5213 · CARD_DISCARDED:5217 · CARD_PLAYED:5235 · SPELL_CAST:5242

