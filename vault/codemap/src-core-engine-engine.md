---
tags: [codemap, generated]
generated: 2026-12-09
---
# src/core/engine/engine.ts（5818行）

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
- L5813 **export** fn `cancelableSource`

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
- L2325 `crossGear`
- L2332 `godLinkHeads`
- L2348 `linkGod`
- L2358 `checkForcedAttack`
- L2363 `execLeave`
- L2708 `payCandidates`
- L2751 `execEffect`
- L4255 `useFree`
- L4302 `playFree`
- L4332 `execMove`
- L4414 `popTop`
- L4433 `faceUpShields`
- L4439 `removeFromShield`
- L4457 `placeOnShield`
- L4481 `putUnder`
- L4499 `underPlaced`
- L4505 `fireHyperspatialTriggers`
- L4520 `setTapped`
- L4528 `moveTo`
- L4538 `putEvolutionFree`
- L4585 `evolveTask`
- L4589 `putIntoBattle`
- L4611 `lookAtTop`
- L4742 `awakenLink`
- L4774 `unlink`
- L4796 `removeOwnSeals`
- L4831 `soulRaid`
- L4864 `withTargets`
- L5002 `abilityTasks`
- L5017 `fireElementEntered`
- L5027 `triggerFrom`
- L5082 `addSimultaneousSubject`
- L5093 `triggerOthers`
- L5101 `whoMatches`
- L5106 `emit`
- L5365 `random`
- L5371 `shuffle`
- L5386 `topOfDeck`
- L5391 `draw`
- L5424 `deckToGrave`
- L5431 `moveCard`
- L5602 `deckLockedBy`
- L5607 `checkStateBased`
- L5650 `gameOver`
- L5670 `sendUnderToDeckBottom`
- L5685 `avertLossFromHand`
- L5702 `avertLossDestroySelf`
- L5733 `avertLossDestroyOwn`
- L5758 `avertLossUnder`
- L5774 `avertLoss`
- L5799 `name`
- L5807 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:300 · CROSS:302 · HYPERIZE:315 · CANCEL_EFFECT:324 · CONCEDE:334 · MANUAL_MOVE:337 · MANUAL_TAP:348 · MANUAL_DRAW:353 · MANUAL_SHUFFLE:358 · MANUAL_POWER:363 · MANUAL_LOG:368 · NEXT_PHASE:378 · END_TURN:381 · CHARGE_MANA:384 · PLAY_CARD:386 · ATTACK:389 · TAP_ABILITY:391

### runPhase
start:479 · draw:529 · end:539

### exec
phase:1110 · turnSwitch:1114 · effect:1118 · denyTriggers:1137 · confirmOptional:1157 · castSpell:1174 · spellToGrave:1193 · enterBattle:1307 · leave:1599 · commandUnseal:1602 · attackSwap:1605 · attackSwapOrder:1608 · pickTrigger:1621 · stepTrigger:1624 · abilityEnd:1649 · kirifudash:1652 · attackEnd:1667 · linkRelease:1692 · hyperize:1710 · blockStep:1731 · attackResolve:1751 · battle:1775 · battleWon:1843 · beforeBreak:1847 · breakShields:1855 · shieldTrigger:1995 · orderShieldTriggers:1998

### execLeave
stay:2466 · millCheck:2468 · shedUnder:2480 · underToDeckBottom:2495 · unflip:2505 · shedTop:2514 · seal:2526 · escape:2535 · destroySelf:2545 · shieldToGrave:2548 · forbiddenCores:2563 · faceUpShieldToGrave:2573 · avertCost:2591 · payCards:2624 · destroyOther:2654

### execEffect
draw:2758 · addManaFromDeck:2781 · addShieldFromDeck:2783 · choose:2785 · nextSummonDiscount:2790 · markUsed:2794 · deckTopTo:2799 · revealUntilSameCost:2838 · discardRandom:2859 · destroyDuplicates:2889 · seal:2907 · discardUnder:2911 · optional:2972 · opponentMay:2982 · sBack:2986 · ifChosen:2997 · repeat:3002 · chooseDest:3025 · revealTopAll:3044 · revealUntil:3071 · attachGear:3109 · buzzRenda:3139 · upToTimes:3168 · magibomber:3178 · manual:3210 · extraTurn:3222 · skipRestOfTurn:3226 · chooseName:3235 · useOnce:3255 · zoneGate:3260 · dSwitchFlip:3262 · winGame:3268 · breakShields:3272 · selfAction:3275 · turnStatic:3332 · playFree:3350 · cancelAttack:3367 · flipSelf:3374 · destroyTopCard:3395 · splitFate:3410 · castSelfTwin:3441 · castOwnTwin:3446 · atTurnEnd:3465 · useAbilityOf:3478 · godLink:3511 · godUnlink:3526 · swapGraveMana:3544 · shieldForce:3553 · dynamo:3569 · shieldPlus:3579 · handPlay:3621 · revealTopUse:3652 · ninjaChange:3683 · payMana:3703 · grSummon:3713 · afterAttack:3724 · chooseNumber:3732 · lookAtHand:3742 · tapOrUntap:3747 · fight:3765 · fightPair:3773 · gachinko:3810 · flipShieldFace:3830 · conditional:3836 · chooseOne:3841 · lookAtTop:3864 · powerMod:3866 · grantKeyword:3884 · move:3904 · bounce:3907 · toHand:3908 · shieldToHand:3909 · graveyardToHand:3910 · toMana:3911 · toGraveyard:3912 · toShield:3913 · toDeckBottom:3914 · toDeckTop:3915 · putIntoBattle:3916 · destroy:3918 · tap:3922 · untap:3924 · putSelfIntoBattle:3931 · warpSummon:3938 · shuffleDeck:3950 · graveToDeckBottom:3957 · keepOneEachToDeck:3980 · graveyardToDeck:4025 · refreshHandShields:4055 · underOrShieldPile:4086 · peekTopUse:4134 · revealTopCard:4169 · playRevealed:4190 · soulRaid:4209 · removeOwnSeals:4211 · awakenLink:4213 · shieldGamble:4216 · playFromHandFree:4236

### execMove
battle:4363 · under:4375 · deckTop:4378 · deckBottom:4390 · shieldTop:4392

### emit
CARD_DRAWN:5112 · CREATURE_SUMMONED:5117 · CREATURE_DESTROYED:5193 · CARD_MOVED:5218 · CREATURE_LEFT:5236 · ATTACK_DECLARED:5248 · CREATURE_TAPPED:5258 · SHIELD_LEFT:5265 · UNDER_LEFT:5277 · CARD_TARGETED:5284 · BLOCKED:5287 · BATTLE_WON:5292 · TURN_STARTED:5305 · TURN_ENDED:5308 · BROKE_SHIELDS:5311 · SHIELD_BROKEN:5315 · SHIELD_ADDED:5320 · CARD_DISCARDED:5324 · CARD_PLAYED:5342 · SPELL_CAST:5349

