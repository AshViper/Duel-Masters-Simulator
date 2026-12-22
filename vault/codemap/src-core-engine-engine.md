---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6548行）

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
- L6543 **export** fn `cancelableSource`

## メソッド

- L330 `handle`
- L445 `manualMoveByRule`
- L485 `manual`
- L493 `nextPhase`
- L500 `enterPhase`
- L506 `runPhase`
- L629 `turnSwitch`
- L673 `chargeMana`
- L686 `playCard`
- L784 `playAlt`
- L799 `payAlt`
- L866 `battleBonus`
- L880 `attack`
- L907 `respond`
- L930 `run`
- L966 `insertFront`
- L970 `flushTriggers`
- L991 `faceDownUntapped`
- L995 `offerHandTriggers`
- L1046 `pickManaToUntap`
- L1062 `gateCandidates`
- L1069 `gateReady`
- L1079 `fireZoneGates`
- L1095 `execZoneGate`
- L1138 `addTrigger`
- L1143 `execPickTrigger`
- L1169 `takeResponse`
- L1175 `effectTasks`
- L1180 `exec`
- L2184 `hasShieldTrigger`
- L2189 `execShieldTrigger`
- L2247 `spellTriggerGranted`
- L2254 `chosenCount`
- L2261 `conditionalTrigger`
- L2269 `execAttackSwap`
- L2350 `carryAttackCount`
- L2359 `stackFromBattle`
- L2390 `execCommandUnseal`
- L2447 `finalField`
- L2453 `sealsLocked`
- L2461 `sealCard`
- L2480 `afterSealRemoved`
- L2508 `crossGear`
- L2515 `godLinkHeads`
- L2531 `linkGod`
- L2541 `checkForcedAttack`
- L2546 `execLeave`
- L2917 `payCandidates`
- L2961 `execEffect`
- L4766 `useFree`
- L4813 `playFree`
- L4849 `execMove`
- L4985 `popTop`
- L5004 `faceUpShields`
- L5010 `removeFromShield`
- L5028 `placeOnShield`
- L5051 `putUnder`
- L5076 `underPlaced`
- L5082 `fireHyperspatialTriggers`
- L5097 `setTapped`
- L5105 `moveTo`
- L5115 `putEvolutionFree`
- L5162 `evolveTask`
- L5166 `putIntoBattle`
- L5188 `lookAtTop`
- L5334 `awakenLink`
- L5366 `unlink`
- L5388 `removeOwnSeals`
- L5423 `soulRaid`
- L5456 `withTargets`
- L5606 `abilityTasks`
- L5622 `fireElementEntered`
- L5632 `triggerFrom`
- L5687 `addSimultaneousSubject`
- L5699 `untapCreature`
- L5709 `graveWatchers`
- L5713 `awake`
- L5717 `triggerOthers`
- L5725 `whoMatches`
- L5730 `emit`
- L6048 `random`
- L6054 `shuffle`
- L6069 `topOfDeck`
- L6074 `draw`
- L6107 `deckToGrave`
- L6117 `moveCard`
- L6312 `deckLockedBy`
- L6317 `checkStateBased`
- L6362 `gameOver`
- L6382 `sendUnderToDeckBottom`
- L6397 `avertLossFromHand`
- L6414 `avertLossDestroySelf`
- L6451 `avertLossDestroyOwn`
- L6476 `avertLossUnder`
- L6492 `avertLoss`
- L6529 `name`
- L6537 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:576 · end:586

### exec
phase:1183 · turnSwitch:1187 · effect:1191 · denyTriggers:1210 · confirmOptional:1230 · castSpell:1247 · spellToGrave:1286 · enterBattle:1417 · leave:1733 · commandUnseal:1736 · attackSwap:1739 · attackSwapOrder:1742 · pickTrigger:1755 · stepTrigger:1758 · abilityEnd:1783 · kirifudash:1786 · attackEnd:1801 · linkRelease:1826 · hyperize:1844 · blockStep:1865 · attackResolve:1887 · battle:1912 · battleWon:1999 · beforeBreak:2003 · breakShields:2011 · shieldTrigger:2161 · orderShieldTriggers:2164

### execLeave
stay:2649 · millCheck:2651 · shedUnder:2663 · underToDeckBottom:2678 · unflip:2688 · shedTop:2697 · seal:2709 · escape:2718 · selfToMana:2728 · destroySelf:2731 · shieldToGrave:2734 · forbiddenCores:2749 · detachGear:2759 · faceUpShieldDown:2764 · faceUpShieldToGrave:2775 · avertCost:2793 · payCards:2826 · destroyOther:2862

### execEffect
draw:2968 · addManaFromDeck:3001 · addShieldFromDeck:3003 · choose:3011 · nextSummonDiscount:3016 · markUsed:3020 · deckTopTo:3025 · revealUntilSameCost:3081 · discardRandom:3102 · destroyDuplicates:3132 · seal:3150 · discardUnder:3154 · optional:3215 · opponentMay:3225 · sBack:3229 · ifChosen:3240 · repeat:3245 · chooseDest:3270 · revealTopAll:3289 · revealUntil:3316 · attachGear:3354 · buzzRenda:3384 · upToTimes:3413 · magibomber:3423 · crossToEvent:3453 · recross:3457 · yobinionFor:3472 · evolveOntoSelf:3483 · launcherE:3496 · lockAllBut:3521 · manual:3539 · extraTurn:3551 · skipRestOfTurn:3555 · ownerTopOrBottom:3564 · chooseName:3577 · useOnce:3597 · zoneGate:3602 · dSwitchFlip:3604 · winGame:3610 · breakShields:3614 · selfAction:3617 · turnStatic:3674 · playFree:3696 · cancelAttack:3713 · flipSelf:3720 · destroyTopCard:3741 · splitFate:3756 · castSelfTwin:3787 · castOwnTwin:3792 · atNextTurnStart:3811 · atTurnEnd:3812 · useAbilityOf:3825 · godLink:3863 · godUnlink:3878 · swapGraveMana:3896 · shieldForce:3905 · dynamo:3921 · shieldPlus:3931 · handPlay:3973 · revealTopUse:4009 · ninjaChange:4098 · payMana:4118 · grSummon:4128 · afterAttack:4139 · unlockHyper:4147 · drawWhenDestroyed:4152 · protectBelowChosen:4156 · ownerChoose:4163 · chooseNumber:4175 · lookAtHand:4185 · tapOrUntap:4190 · fight:4208 · fightPair:4216 · gachinko:4253 · flipShieldFace:4275 · forceBlock:4281 · conditional:4285 · chooseOne:4290 · lookAtTop:4313 · mekuraidDone:4315 · powerMod:4321 · grantKeyword:4341 · move:4361 · ownerSacrifice:4363 · bounce:4368 · toHand:4369 · shieldToHand:4370 · graveyardToHand:4371 · toMana:4372 · toGraveyard:4373 · toShield:4374 · toDeckBottom:4375 · toDeckTop:4376 · putIntoBattle:4377 · destroy:4379 · tap:4387 · untap:4389 · turnFaceDown:4396 · putSelfIntoBattle:4401 · warpSummon:4408 · shuffleDeck:4420 · graveToDeckBottom:4427 · keepOneEachToDeck:4450 · graveyardToDeck:4495 · refreshHandShields:4525 · selfUnder:4556 · underOrShieldPile:4569 · peekTopUse:4617 · revealTopCard:4652 · playRevealed:4697 · soulRaid:4720 · removeOwnSeals:4722 · awakenLink:4724 · shieldGamble:4727 · playFromHandFree:4747

### execMove
abyss:4894 · battle:4903 · under:4921 · deckTop:4924 · deckBottom:4936 · shieldTop:4938

### emit
CARD_DRAWN:5736 · CREATURE_SUMMONED:5741 · CREATURE_DESTROYED:5832 · CARD_MOVED:5866 · CREATURE_LEFT:5903 · ATTACK_DECLARED:5915 · CREATURE_TAPPED:5929 · SHIELD_LEFT:5936 · UNDER_LEFT:5951 · CARD_TARGETED:5958 · BLOCKED:5961 · BATTLE_WON:5972 · TURN_STARTED:5985 · TURN_ENDED:5988 · BROKE_SHIELDS:5991 · SHIELD_BROKEN:5996 · SHIELD_ADDED:6001 · CARD_DISCARDED:6006 · CARD_PLAYED:6025 · SPELL_CAST:6032

