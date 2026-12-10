---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/engine/engine.ts（5915行）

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
- L229 fn `civAssignable`
- L246 fn `bindSubjectFilters`
- L272 fn `bindCondition`
- L279 fn `bindEvent`
- L300 **export** class `Ctx`
- L5910 **export** fn `cancelableSource`

## メソッド

- L313 `handle`
- L428 `manualMoveByRule`
- L468 `manual`
- L476 `nextPhase`
- L483 `enterPhase`
- L489 `runPhase`
- L593 `turnSwitch`
- L632 `chargeMana`
- L645 `playCard`
- L740 `playAlt`
- L755 `payAlt`
- L818 `battleBonus`
- L832 `attack`
- L858 `respond`
- L881 `run`
- L917 `insertFront`
- L921 `flushTriggers`
- L942 `offerHandTriggers`
- L990 `pickManaToUntap`
- L1006 `gateCandidates`
- L1013 `gateReady`
- L1023 `fireZoneGates`
- L1039 `execZoneGate`
- L1082 `addTrigger`
- L1087 `execPickTrigger`
- L1113 `takeResponse`
- L1119 `effectTasks`
- L1124 `exec`
- L2034 `execShieldTrigger`
- L2088 `spellTriggerGranted`
- L2095 `chosenCount`
- L2102 `conditionalTrigger`
- L2110 `execAttackSwap`
- L2190 `carryAttackCount`
- L2199 `stackFromBattle`
- L2230 `execCommandUnseal`
- L2287 `finalField`
- L2293 `sealsLocked`
- L2301 `sealCard`
- L2320 `afterSealRemoved`
- L2347 `crossGear`
- L2354 `godLinkHeads`
- L2370 `linkGod`
- L2380 `checkForcedAttack`
- L2385 `execLeave`
- L2730 `payCandidates`
- L2773 `execEffect`
- L4322 `useFree`
- L4369 `playFree`
- L4399 `execMove`
- L4495 `popTop`
- L4514 `faceUpShields`
- L4520 `removeFromShield`
- L4538 `placeOnShield`
- L4562 `putUnder`
- L4580 `underPlaced`
- L4586 `fireHyperspatialTriggers`
- L4601 `setTapped`
- L4609 `moveTo`
- L4619 `putEvolutionFree`
- L4666 `evolveTask`
- L4670 `putIntoBattle`
- L4692 `lookAtTop`
- L4836 `awakenLink`
- L4868 `unlink`
- L4890 `removeOwnSeals`
- L4925 `soulRaid`
- L4958 `withTargets`
- L5096 `abilityTasks`
- L5111 `fireElementEntered`
- L5121 `triggerFrom`
- L5176 `addSimultaneousSubject`
- L5187 `triggerOthers`
- L5195 `whoMatches`
- L5200 `emit`
- L5459 `random`
- L5465 `shuffle`
- L5480 `topOfDeck`
- L5485 `draw`
- L5518 `deckToGrave`
- L5525 `moveCard`
- L5697 `deckLockedBy`
- L5702 `checkStateBased`
- L5747 `gameOver`
- L5767 `sendUnderToDeckBottom`
- L5782 `avertLossFromHand`
- L5799 `avertLossDestroySelf`
- L5830 `avertLossDestroyOwn`
- L5855 `avertLossUnder`
- L5871 `avertLoss`
- L5896 `name`
- L5904 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:317 · CROSS:319 · HYPERIZE:332 · CANCEL_EFFECT:341 · CONCEDE:351 · MANUAL_MOVE:354 · MANUAL_TAP:365 · MANUAL_DRAW:370 · MANUAL_SHUFFLE:375 · MANUAL_POWER:380 · MANUAL_LOG:385 · NEXT_PHASE:395 · END_TURN:398 · CHARGE_MANA:401 · PLAY_CARD:403 · ATTACK:406 · TAP_ABILITY:408

### runPhase
start:496 · draw:546 · end:556

### exec
phase:1127 · turnSwitch:1131 · effect:1135 · denyTriggers:1154 · confirmOptional:1174 · castSpell:1191 · spellToGrave:1210 · enterBattle:1324 · leave:1616 · commandUnseal:1619 · attackSwap:1622 · attackSwapOrder:1625 · pickTrigger:1638 · stepTrigger:1641 · abilityEnd:1666 · kirifudash:1669 · attackEnd:1684 · linkRelease:1709 · hyperize:1727 · blockStep:1748 · attackResolve:1768 · battle:1792 · battleWon:1860 · beforeBreak:1864 · breakShields:1872 · shieldTrigger:2012 · orderShieldTriggers:2015

### execLeave
stay:2488 · millCheck:2490 · shedUnder:2502 · underToDeckBottom:2517 · unflip:2527 · shedTop:2536 · seal:2548 · escape:2557 · destroySelf:2567 · shieldToGrave:2570 · forbiddenCores:2585 · faceUpShieldToGrave:2595 · avertCost:2613 · payCards:2646 · destroyOther:2676

### execEffect
draw:2780 · addManaFromDeck:2803 · addShieldFromDeck:2805 · choose:2807 · nextSummonDiscount:2812 · markUsed:2816 · deckTopTo:2821 · revealUntilSameCost:2860 · discardRandom:2881 · destroyDuplicates:2911 · seal:2929 · discardUnder:2933 · optional:2994 · opponentMay:3004 · sBack:3008 · ifChosen:3019 · repeat:3024 · chooseDest:3047 · revealTopAll:3066 · revealUntil:3093 · attachGear:3131 · buzzRenda:3161 · upToTimes:3190 · magibomber:3200 · manual:3232 · extraTurn:3244 · skipRestOfTurn:3248 · chooseName:3257 · useOnce:3277 · zoneGate:3282 · dSwitchFlip:3284 · winGame:3290 · breakShields:3294 · selfAction:3297 · turnStatic:3354 · playFree:3372 · cancelAttack:3389 · flipSelf:3396 · destroyTopCard:3417 · splitFate:3432 · castSelfTwin:3463 · castOwnTwin:3468 · atTurnEnd:3487 · useAbilityOf:3500 · godLink:3533 · godUnlink:3548 · swapGraveMana:3566 · shieldForce:3575 · dynamo:3591 · shieldPlus:3601 · handPlay:3643 · revealTopUse:3674 · ninjaChange:3728 · payMana:3748 · grSummon:3758 · afterAttack:3769 · chooseNumber:3777 · lookAtHand:3787 · tapOrUntap:3792 · fight:3810 · fightPair:3818 · gachinko:3855 · flipShieldFace:3875 · conditional:3881 · chooseOne:3886 · lookAtTop:3909 · powerMod:3911 · grantKeyword:3929 · move:3949 · bounce:3952 · toHand:3953 · shieldToHand:3954 · graveyardToHand:3955 · toMana:3956 · toGraveyard:3957 · toShield:3958 · toDeckBottom:3959 · toDeckTop:3960 · putIntoBattle:3961 · destroy:3963 · tap:3967 · untap:3969 · putSelfIntoBattle:3976 · warpSummon:3983 · shuffleDeck:3995 · graveToDeckBottom:4002 · keepOneEachToDeck:4025 · graveyardToDeck:4070 · refreshHandShields:4100 · underOrShieldPile:4131 · peekTopUse:4179 · revealTopCard:4214 · playRevealed:4257 · soulRaid:4276 · removeOwnSeals:4278 · awakenLink:4280 · shieldGamble:4283 · playFromHandFree:4303

### execMove
battle:4444 · under:4456 · deckTop:4459 · deckBottom:4471 · shieldTop:4473

### emit
CARD_DRAWN:5206 · CREATURE_SUMMONED:5211 · CREATURE_DESTROYED:5287 · CARD_MOVED:5312 · CREATURE_LEFT:5330 · ATTACK_DECLARED:5342 · CREATURE_TAPPED:5352 · SHIELD_LEFT:5359 · UNDER_LEFT:5371 · CARD_TARGETED:5378 · BLOCKED:5381 · BATTLE_WON:5386 · TURN_STARTED:5399 · TURN_ENDED:5402 · BROKE_SHIELDS:5405 · SHIELD_BROKEN:5409 · SHIELD_ADDED:5414 · CARD_DISCARDED:5418 · CARD_PLAYED:5436 · SPELL_CAST:5443

