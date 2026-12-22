---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6551行）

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
- L6546 **export** fn `cancelableSource`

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
- L2187 `hasShieldTrigger`
- L2192 `execShieldTrigger`
- L2250 `spellTriggerGranted`
- L2257 `chosenCount`
- L2264 `conditionalTrigger`
- L2272 `execAttackSwap`
- L2353 `carryAttackCount`
- L2362 `stackFromBattle`
- L2393 `execCommandUnseal`
- L2450 `finalField`
- L2456 `sealsLocked`
- L2464 `sealCard`
- L2483 `afterSealRemoved`
- L2511 `crossGear`
- L2518 `godLinkHeads`
- L2534 `linkGod`
- L2544 `checkForcedAttack`
- L2549 `execLeave`
- L2920 `payCandidates`
- L2964 `execEffect`
- L4769 `useFree`
- L4816 `playFree`
- L4852 `execMove`
- L4988 `popTop`
- L5007 `faceUpShields`
- L5013 `removeFromShield`
- L5031 `placeOnShield`
- L5054 `putUnder`
- L5079 `underPlaced`
- L5085 `fireHyperspatialTriggers`
- L5100 `setTapped`
- L5108 `moveTo`
- L5118 `putEvolutionFree`
- L5165 `evolveTask`
- L5169 `putIntoBattle`
- L5191 `lookAtTop`
- L5337 `awakenLink`
- L5369 `unlink`
- L5391 `removeOwnSeals`
- L5426 `soulRaid`
- L5459 `withTargets`
- L5609 `abilityTasks`
- L5625 `fireElementEntered`
- L5635 `triggerFrom`
- L5690 `addSimultaneousSubject`
- L5702 `untapCreature`
- L5712 `graveWatchers`
- L5716 `awake`
- L5720 `triggerOthers`
- L5728 `whoMatches`
- L5733 `emit`
- L6051 `random`
- L6057 `shuffle`
- L6072 `topOfDeck`
- L6077 `draw`
- L6110 `deckToGrave`
- L6120 `moveCard`
- L6315 `deckLockedBy`
- L6320 `checkStateBased`
- L6365 `gameOver`
- L6385 `sendUnderToDeckBottom`
- L6400 `avertLossFromHand`
- L6417 `avertLossDestroySelf`
- L6454 `avertLossDestroyOwn`
- L6479 `avertLossUnder`
- L6495 `avertLoss`
- L6532 `name`
- L6540 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:576 · end:586

### exec
phase:1183 · turnSwitch:1187 · effect:1191 · denyTriggers:1210 · confirmOptional:1230 · castSpell:1250 · spellToGrave:1289 · enterBattle:1420 · leave:1736 · commandUnseal:1739 · attackSwap:1742 · attackSwapOrder:1745 · pickTrigger:1758 · stepTrigger:1761 · abilityEnd:1786 · kirifudash:1789 · attackEnd:1804 · linkRelease:1829 · hyperize:1847 · blockStep:1868 · attackResolve:1890 · battle:1915 · battleWon:2002 · beforeBreak:2006 · breakShields:2014 · shieldTrigger:2164 · orderShieldTriggers:2167

### execLeave
stay:2652 · millCheck:2654 · shedUnder:2666 · underToDeckBottom:2681 · unflip:2691 · shedTop:2700 · seal:2712 · escape:2721 · selfToMana:2731 · destroySelf:2734 · shieldToGrave:2737 · forbiddenCores:2752 · detachGear:2762 · faceUpShieldDown:2767 · faceUpShieldToGrave:2778 · avertCost:2796 · payCards:2829 · destroyOther:2865

### execEffect
draw:2971 · addManaFromDeck:3004 · addShieldFromDeck:3006 · choose:3014 · nextSummonDiscount:3019 · markUsed:3023 · deckTopTo:3028 · revealUntilSameCost:3084 · discardRandom:3105 · destroyDuplicates:3135 · seal:3153 · discardUnder:3157 · optional:3218 · opponentMay:3228 · sBack:3232 · ifChosen:3243 · repeat:3248 · chooseDest:3273 · revealTopAll:3292 · revealUntil:3319 · attachGear:3357 · buzzRenda:3387 · upToTimes:3416 · magibomber:3426 · crossToEvent:3456 · recross:3460 · yobinionFor:3475 · evolveOntoSelf:3486 · launcherE:3499 · lockAllBut:3524 · manual:3542 · extraTurn:3554 · skipRestOfTurn:3558 · ownerTopOrBottom:3567 · chooseName:3580 · useOnce:3600 · zoneGate:3605 · dSwitchFlip:3607 · winGame:3613 · breakShields:3617 · selfAction:3620 · turnStatic:3677 · playFree:3699 · cancelAttack:3716 · flipSelf:3723 · destroyTopCard:3744 · splitFate:3759 · castSelfTwin:3790 · castOwnTwin:3795 · atNextTurnStart:3814 · atTurnEnd:3815 · useAbilityOf:3828 · godLink:3866 · godUnlink:3881 · swapGraveMana:3899 · shieldForce:3908 · dynamo:3924 · shieldPlus:3934 · handPlay:3976 · revealTopUse:4012 · ninjaChange:4101 · payMana:4121 · grSummon:4131 · afterAttack:4142 · unlockHyper:4150 · drawWhenDestroyed:4155 · protectBelowChosen:4159 · ownerChoose:4166 · chooseNumber:4178 · lookAtHand:4188 · tapOrUntap:4193 · fight:4211 · fightPair:4219 · gachinko:4256 · flipShieldFace:4278 · forceBlock:4284 · conditional:4288 · chooseOne:4293 · lookAtTop:4316 · mekuraidDone:4318 · powerMod:4324 · grantKeyword:4344 · move:4364 · ownerSacrifice:4366 · bounce:4371 · toHand:4372 · shieldToHand:4373 · graveyardToHand:4374 · toMana:4375 · toGraveyard:4376 · toShield:4377 · toDeckBottom:4378 · toDeckTop:4379 · putIntoBattle:4380 · destroy:4382 · tap:4390 · untap:4392 · turnFaceDown:4399 · putSelfIntoBattle:4404 · warpSummon:4411 · shuffleDeck:4423 · graveToDeckBottom:4430 · keepOneEachToDeck:4453 · graveyardToDeck:4498 · refreshHandShields:4528 · selfUnder:4559 · underOrShieldPile:4572 · peekTopUse:4620 · revealTopCard:4655 · playRevealed:4700 · soulRaid:4723 · removeOwnSeals:4725 · awakenLink:4727 · shieldGamble:4730 · playFromHandFree:4750

### execMove
abyss:4897 · battle:4906 · under:4924 · deckTop:4927 · deckBottom:4939 · shieldTop:4941

### emit
CARD_DRAWN:5739 · CREATURE_SUMMONED:5744 · CREATURE_DESTROYED:5835 · CARD_MOVED:5869 · CREATURE_LEFT:5906 · ATTACK_DECLARED:5918 · CREATURE_TAPPED:5932 · SHIELD_LEFT:5939 · UNDER_LEFT:5954 · CARD_TARGETED:5961 · BLOCKED:5964 · BATTLE_WON:5975 · TURN_STARTED:5988 · TURN_ENDED:5991 · BROKE_SHIELDS:5994 · SHIELD_BROKEN:5999 · SHIELD_ADDED:6004 · CARD_DISCARDED:6009 · CARD_PLAYED:6028 · SPELL_CAST:6035

