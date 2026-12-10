---
tags: [codemap, generated]
generated: 2026-12-10
---
# src/core/engine/engine.ts（5930行）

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
- L5925 **export** fn `cancelableSource`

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
- L4510 `popTop`
- L4529 `faceUpShields`
- L4535 `removeFromShield`
- L4553 `placeOnShield`
- L4577 `putUnder`
- L4595 `underPlaced`
- L4601 `fireHyperspatialTriggers`
- L4616 `setTapped`
- L4624 `moveTo`
- L4634 `putEvolutionFree`
- L4681 `evolveTask`
- L4685 `putIntoBattle`
- L4707 `lookAtTop`
- L4851 `awakenLink`
- L4883 `unlink`
- L4905 `removeOwnSeals`
- L4940 `soulRaid`
- L4973 `withTargets`
- L5111 `abilityTasks`
- L5126 `fireElementEntered`
- L5136 `triggerFrom`
- L5191 `addSimultaneousSubject`
- L5202 `triggerOthers`
- L5210 `whoMatches`
- L5215 `emit`
- L5474 `random`
- L5480 `shuffle`
- L5495 `topOfDeck`
- L5500 `draw`
- L5533 `deckToGrave`
- L5540 `moveCard`
- L5712 `deckLockedBy`
- L5717 `checkStateBased`
- L5762 `gameOver`
- L5782 `sendUnderToDeckBottom`
- L5797 `avertLossFromHand`
- L5814 `avertLossDestroySelf`
- L5845 `avertLossDestroyOwn`
- L5870 `avertLossUnder`
- L5886 `avertLoss`
- L5911 `name`
- L5919 `log`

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
CARD_DRAWN:5221 · CREATURE_SUMMONED:5226 · CREATURE_DESTROYED:5302 · CARD_MOVED:5327 · CREATURE_LEFT:5345 · ATTACK_DECLARED:5357 · CREATURE_TAPPED:5367 · SHIELD_LEFT:5374 · UNDER_LEFT:5386 · CARD_TARGETED:5393 · BLOCKED:5396 · BATTLE_WON:5401 · TURN_STARTED:5414 · TURN_ENDED:5417 · BROKE_SHIELDS:5420 · SHIELD_BROKEN:5424 · SHIELD_ADDED:5429 · CARD_DISCARDED:5433 · CARD_PLAYED:5451 · SPELL_CAST:5458

