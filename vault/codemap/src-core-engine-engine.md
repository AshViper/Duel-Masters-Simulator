---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6509行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲームエンジン本体。applyAction(state, action) で新しい状態を返す純粋な入口を持ち、

## トップレベル

- L114 **export** interface `ApplyResult`
- L119 **export** fn `applyAction`
- L123 fn `applyOne`
- L135 **export** class `IllegalAction`
- L137 interface `Response`
- L195 **export** fn `describeTrigger`
- L205 **export** interface `PendingEffectItem`
- L217 **export** fn `pendingEffectList`
- L243 fn `civAssignable`
- L260 fn `bindSubjectFilters`
- L286 fn `bindCondition`
- L293 fn `bindEvent`
- L317 **export** class `Ctx`
- L6504 **export** fn `cancelableSource`

## メソッド

- L330 `handle`
- L445 `manualMoveByRule`
- L485 `manual`
- L493 `nextPhase`
- L500 `enterPhase`
- L506 `runPhase`
- L618 `turnSwitch`
- L662 `chargeMana`
- L675 `playCard`
- L773 `playAlt`
- L788 `payAlt`
- L855 `battleBonus`
- L869 `attack`
- L896 `respond`
- L919 `run`
- L955 `insertFront`
- L959 `flushTriggers`
- L980 `faceDownUntapped`
- L984 `offerHandTriggers`
- L1035 `pickManaToUntap`
- L1051 `gateCandidates`
- L1058 `gateReady`
- L1068 `fireZoneGates`
- L1084 `execZoneGate`
- L1127 `addTrigger`
- L1132 `execPickTrigger`
- L1158 `takeResponse`
- L1164 `effectTasks`
- L1169 `exec`
- L2164 `hasShieldTrigger`
- L2169 `execShieldTrigger`
- L2224 `spellTriggerGranted`
- L2231 `chosenCount`
- L2238 `conditionalTrigger`
- L2246 `execAttackSwap`
- L2327 `carryAttackCount`
- L2336 `stackFromBattle`
- L2367 `execCommandUnseal`
- L2424 `finalField`
- L2430 `sealsLocked`
- L2438 `sealCard`
- L2457 `afterSealRemoved`
- L2485 `crossGear`
- L2492 `godLinkHeads`
- L2508 `linkGod`
- L2518 `checkForcedAttack`
- L2523 `execLeave`
- L2894 `payCandidates`
- L2938 `execEffect`
- L4737 `useFree`
- L4784 `playFree`
- L4820 `execMove`
- L4955 `popTop`
- L4974 `faceUpShields`
- L4980 `removeFromShield`
- L4998 `placeOnShield`
- L5021 `putUnder`
- L5046 `underPlaced`
- L5052 `fireHyperspatialTriggers`
- L5067 `setTapped`
- L5075 `moveTo`
- L5085 `putEvolutionFree`
- L5132 `evolveTask`
- L5136 `putIntoBattle`
- L5158 `lookAtTop`
- L5304 `awakenLink`
- L5336 `unlink`
- L5358 `removeOwnSeals`
- L5393 `soulRaid`
- L5426 `withTargets`
- L5576 `abilityTasks`
- L5592 `fireElementEntered`
- L5602 `triggerFrom`
- L5657 `addSimultaneousSubject`
- L5669 `untapCreature`
- L5678 `triggerOthers`
- L5686 `whoMatches`
- L5691 `emit`
- L6009 `random`
- L6015 `shuffle`
- L6030 `topOfDeck`
- L6035 `draw`
- L6068 `deckToGrave`
- L6078 `moveCard`
- L6273 `deckLockedBy`
- L6278 `checkStateBased`
- L6323 `gameOver`
- L6343 `sendUnderToDeckBottom`
- L6358 `avertLossFromHand`
- L6375 `avertLossDestroySelf`
- L6412 `avertLossDestroyOwn`
- L6437 `avertLossUnder`
- L6453 `avertLoss`
- L6490 `name`
- L6498 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:570 · end:580

### exec
phase:1172 · turnSwitch:1176 · effect:1180 · denyTriggers:1199 · confirmOptional:1219 · castSpell:1236 · spellToGrave:1275 · enterBattle:1397 · leave:1713 · commandUnseal:1716 · attackSwap:1719 · attackSwapOrder:1722 · pickTrigger:1735 · stepTrigger:1738 · abilityEnd:1763 · kirifudash:1766 · attackEnd:1781 · linkRelease:1806 · hyperize:1824 · blockStep:1845 · attackResolve:1867 · battle:1892 · battleWon:1979 · beforeBreak:1983 · breakShields:1991 · shieldTrigger:2141 · orderShieldTriggers:2144

### execLeave
stay:2626 · millCheck:2628 · shedUnder:2640 · underToDeckBottom:2655 · unflip:2665 · shedTop:2674 · seal:2686 · escape:2695 · selfToMana:2705 · destroySelf:2708 · shieldToGrave:2711 · forbiddenCores:2726 · detachGear:2736 · faceUpShieldDown:2741 · faceUpShieldToGrave:2752 · avertCost:2770 · payCards:2803 · destroyOther:2839

### execEffect
draw:2945 · addManaFromDeck:2978 · addShieldFromDeck:2980 · choose:2988 · nextSummonDiscount:2993 · markUsed:2997 · deckTopTo:3002 · revealUntilSameCost:3058 · discardRandom:3079 · destroyDuplicates:3109 · seal:3127 · discardUnder:3131 · optional:3192 · opponentMay:3202 · sBack:3206 · ifChosen:3217 · repeat:3222 · chooseDest:3247 · revealTopAll:3266 · revealUntil:3293 · attachGear:3331 · buzzRenda:3361 · upToTimes:3390 · magibomber:3400 · crossToEvent:3430 · recross:3434 · yobinionFor:3449 · evolveOntoSelf:3460 · launcherE:3473 · lockAllBut:3498 · manual:3516 · extraTurn:3528 · skipRestOfTurn:3532 · ownerTopOrBottom:3541 · chooseName:3554 · useOnce:3574 · zoneGate:3579 · dSwitchFlip:3581 · winGame:3587 · breakShields:3591 · selfAction:3594 · turnStatic:3651 · playFree:3673 · cancelAttack:3690 · flipSelf:3697 · destroyTopCard:3718 · splitFate:3733 · castSelfTwin:3764 · castOwnTwin:3769 · atTurnEnd:3788 · useAbilityOf:3801 · godLink:3839 · godUnlink:3854 · swapGraveMana:3872 · shieldForce:3881 · dynamo:3897 · shieldPlus:3907 · handPlay:3949 · revealTopUse:3985 · ninjaChange:4074 · payMana:4094 · grSummon:4104 · afterAttack:4115 · unlockHyper:4123 · drawWhenDestroyed:4128 · protectBelowChosen:4132 · ownerChoose:4139 · chooseNumber:4151 · lookAtHand:4161 · tapOrUntap:4166 · fight:4184 · fightPair:4192 · gachinko:4229 · flipShieldFace:4251 · forceBlock:4257 · conditional:4261 · chooseOne:4266 · lookAtTop:4289 · mekuraidDone:4291 · powerMod:4297 · grantKeyword:4317 · move:4337 · ownerSacrifice:4339 · bounce:4344 · toHand:4345 · shieldToHand:4346 · graveyardToHand:4347 · toMana:4348 · toGraveyard:4349 · toShield:4350 · toDeckBottom:4351 · toDeckTop:4352 · putIntoBattle:4353 · destroy:4355 · tap:4363 · untap:4365 · putSelfIntoBattle:4372 · warpSummon:4379 · shuffleDeck:4391 · graveToDeckBottom:4398 · keepOneEachToDeck:4421 · graveyardToDeck:4466 · refreshHandShields:4496 · selfUnder:4527 · underOrShieldPile:4540 · peekTopUse:4588 · revealTopCard:4623 · playRevealed:4668 · soulRaid:4691 · removeOwnSeals:4693 · awakenLink:4695 · shieldGamble:4698 · playFromHandFree:4718

### execMove
abyss:4865 · battle:4874 · under:4891 · deckTop:4894 · deckBottom:4906 · shieldTop:4908

### emit
CARD_DRAWN:5697 · CREATURE_SUMMONED:5702 · CREATURE_DESTROYED:5793 · CARD_MOVED:5827 · CREATURE_LEFT:5864 · ATTACK_DECLARED:5876 · CREATURE_TAPPED:5890 · SHIELD_LEFT:5897 · UNDER_LEFT:5912 · CARD_TARGETED:5919 · BLOCKED:5922 · BATTLE_WON:5933 · TURN_STARTED:5946 · TURN_ENDED:5949 · BROKE_SHIELDS:5952 · SHIELD_BROKEN:5957 · SHIELD_ADDED:5962 · CARD_DISCARDED:5967 · CARD_PLAYED:5986 · SPELL_CAST:5993

