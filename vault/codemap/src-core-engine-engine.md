---
tags: [codemap, generated]
generated: 2026-12-01
---
# src/core/engine/engine.ts（5537行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L106 **export** interface `ApplyResult`
- L111 **export** fn `applyAction`
- L123 **export** class `IllegalAction`
- L125 interface `Response`
- L179 **export** fn `describeTrigger`
- L189 **export** interface `PendingEffectItem`
- L199 **export** fn `pendingEffectList`
- L219 fn `bindSubjectFilters`
- L245 fn `bindCondition`
- L252 fn `bindEvent`
- L273 **export** class `Ctx`
- L5532 **export** fn `cancelableSource`

## メソッド

- L286 `handle`
- L401 `manualMoveByRule`
- L435 `manual`
- L443 `nextPhase`
- L450 `enterPhase`
- L456 `runPhase`
- L560 `turnSwitch`
- L599 `chargeMana`
- L612 `playCard`
- L704 `playAlt`
- L719 `payAlt`
- L782 `battleBonus`
- L796 `attack`
- L822 `respond`
- L845 `run`
- L881 `insertFront`
- L885 `flushTriggers`
- L906 `offerHandTriggers`
- L954 `pickManaToUntap`
- L970 `gateCandidates`
- L977 `gateReady`
- L987 `fireZoneGates`
- L1003 `execZoneGate`
- L1046 `addTrigger`
- L1051 `execPickTrigger`
- L1077 `takeResponse`
- L1083 `effectTasks`
- L1088 `exec`
- L1957 `execShieldTrigger`
- L2011 `spellTriggerGranted`
- L2018 `conditionalTrigger`
- L2024 `execAttackSwap`
- L2106 `stackFromBattle`
- L2137 `execCommandUnseal`
- L2194 `finalField`
- L2200 `sealsLocked`
- L2208 `sealCard`
- L2227 `afterSealRemoved`
- L2250 `crossGear`
- L2257 `godLinkHeads`
- L2273 `linkGod`
- L2283 `checkForcedAttack`
- L2288 `execLeave`
- L2621 `payCandidates`
- L2664 `execEffect`
- L4135 `useFree`
- L4177 `playFree`
- L4202 `execMove`
- L4271 `popTop`
- L4290 `faceUpShields`
- L4296 `removeFromShield`
- L4314 `placeOnShield`
- L4338 `putUnder`
- L4355 `setTapped`
- L4363 `moveTo`
- L4372 `putIntoBattle`
- L4392 `lookAtTop`
- L4497 `awakenLink`
- L4528 `unlink`
- L4550 `removeOwnSeals`
- L4585 `soulRaid`
- L4617 `withTargets`
- L4755 `abilityTasks`
- L4769 `triggerFrom`
- L4817 `triggerOthers`
- L4825 `whoMatches`
- L4830 `emit`
- L5084 `random`
- L5090 `shuffle`
- L5105 `topOfDeck`
- L5110 `draw`
- L5143 `deckToGrave`
- L5150 `moveCard`
- L5321 `deckLockedBy`
- L5326 `checkStateBased`
- L5369 `gameOver`
- L5389 `sendUnderToDeckBottom`
- L5404 `avertLossFromHand`
- L5421 `avertLossDestroySelf`
- L5452 `avertLossDestroyOwn`
- L5477 `avertLossUnder`
- L5493 `avertLoss`
- L5518 `name`
- L5526 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:290 · CROSS:292 · HYPERIZE:305 · CANCEL_EFFECT:314 · CONCEDE:324 · MANUAL_MOVE:327 · MANUAL_TAP:338 · MANUAL_DRAW:343 · MANUAL_SHUFFLE:348 · MANUAL_POWER:353 · MANUAL_LOG:358 · NEXT_PHASE:368 · END_TURN:371 · CHARGE_MANA:374 · PLAY_CARD:376 · ATTACK:379 · TAP_ABILITY:381

### runPhase
start:463 · draw:513 · end:523

### exec
phase:1091 · turnSwitch:1095 · effect:1099 · denyTriggers:1118 · confirmOptional:1138 · castSpell:1155 · spellToGrave:1172 · enterBattle:1251 · leave:1539 · commandUnseal:1542 · attackSwap:1545 · attackSwapOrder:1548 · pickTrigger:1561 · stepTrigger:1564 · abilityEnd:1589 · kirifudash:1592 · attackEnd:1607 · linkRelease:1632 · hyperize:1650 · blockStep:1671 · attackResolve:1691 · battle:1715 · battleWon:1783 · beforeBreak:1787 · breakShields:1795 · shieldTrigger:1935 · orderShieldTriggers:1938

### execLeave
stay:2391 · shedUnder:2393 · underToDeckBottom:2408 · unflip:2418 · shedTop:2427 · seal:2439 · escape:2448 · destroySelf:2458 · shieldToGrave:2461 · forbiddenCores:2476 · faceUpShieldToGrave:2486 · avertCost:2504 · payCards:2537 · destroyOther:2567

### execEffect
draw:2671 · addManaFromDeck:2694 · addShieldFromDeck:2696 · choose:2698 · nextSummonDiscount:2703 · markUsed:2707 · deckTopTo:2712 · revealUntilSameCost:2751 · discardRandom:2772 · destroyDuplicates:2802 · seal:2820 · discardUnder:2824 · optional:2885 · opponentMay:2895 · sBack:2899 · ifChosen:2910 · repeat:2915 · chooseDest:2938 · revealTopAll:2957 · revealUntil:2984 · attachGear:3016 · buzzRenda:3046 · upToTimes:3075 · magibomber:3085 · manual:3117 · extraTurn:3129 · skipRestOfTurn:3133 · chooseName:3142 · useOnce:3162 · zoneGate:3167 · dSwitchFlip:3169 · winGame:3175 · breakShields:3179 · selfAction:3182 · turnStatic:3239 · playFree:3257 · cancelAttack:3261 · flipSelf:3268 · destroyTopCard:3288 · splitFate:3303 · castSelfTwin:3334 · castOwnTwin:3339 · atTurnEnd:3357 · useAbilityOf:3370 · godLink:3403 · godUnlink:3418 · swapGraveMana:3436 · shieldForce:3445 · dynamo:3461 · shieldPlus:3471 · handPlay:3513 · revealTopUse:3544 · ninjaChange:3575 · payMana:3595 · grSummon:3605 · afterAttack:3616 · chooseNumber:3624 · lookAtHand:3634 · tapOrUntap:3639 · fight:3657 · fightPair:3665 · gachinko:3702 · flipShieldFace:3722 · conditional:3728 · chooseOne:3733 · lookAtTop:3756 · powerMod:3758 · grantKeyword:3776 · move:3796 · bounce:3799 · toHand:3800 · shieldToHand:3801 · graveyardToHand:3802 · toMana:3803 · toGraveyard:3804 · toShield:3805 · toDeckBottom:3806 · toDeckTop:3807 · putIntoBattle:3808 · destroy:3810 · tap:3814 · untap:3816 · putSelfIntoBattle:3823 · shuffleDeck:3830 · graveToDeckBottom:3837 · keepOneEachToDeck:3860 · graveyardToDeck:3905 · refreshHandShields:3935 · underOrShieldPile:3966 · peekTopUse:4014 · revealTopCard:4049 · playRevealed:4071 · soulRaid:4089 · removeOwnSeals:4091 · awakenLink:4093 · shieldGamble:4096 · playFromHandFree:4116

### execMove
battle:4222 · under:4232 · deckTop:4235 · deckBottom:4247 · shieldTop:4249

### emit
CARD_DRAWN:4836 · CREATURE_SUMMONED:4841 · CREATURE_DESTROYED:4916 · CARD_MOVED:4941 · CREATURE_LEFT:4955 · ATTACK_DECLARED:4967 · CREATURE_TAPPED:4977 · SHIELD_LEFT:4984 · UNDER_LEFT:4996 · CARD_TARGETED:5003 · BLOCKED:5006 · BATTLE_WON:5011 · TURN_STARTED:5024 · TURN_ENDED:5027 · BROKE_SHIELDS:5030 · SHIELD_BROKEN:5034 · SHIELD_ADDED:5039 · CARD_DISCARDED:5043 · CARD_PLAYED:5061 · SPELL_CAST:5068

