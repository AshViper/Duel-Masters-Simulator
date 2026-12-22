---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6531行）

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
- L6526 **export** fn `cancelableSource`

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
- L2244 `spellTriggerGranted`
- L2251 `chosenCount`
- L2258 `conditionalTrigger`
- L2266 `execAttackSwap`
- L2347 `carryAttackCount`
- L2356 `stackFromBattle`
- L2387 `execCommandUnseal`
- L2444 `finalField`
- L2450 `sealsLocked`
- L2458 `sealCard`
- L2477 `afterSealRemoved`
- L2505 `crossGear`
- L2512 `godLinkHeads`
- L2528 `linkGod`
- L2538 `checkForcedAttack`
- L2543 `execLeave`
- L2914 `payCandidates`
- L2958 `execEffect`
- L4758 `useFree`
- L4805 `playFree`
- L4841 `execMove`
- L4977 `popTop`
- L4996 `faceUpShields`
- L5002 `removeFromShield`
- L5020 `placeOnShield`
- L5043 `putUnder`
- L5068 `underPlaced`
- L5074 `fireHyperspatialTriggers`
- L5089 `setTapped`
- L5097 `moveTo`
- L5107 `putEvolutionFree`
- L5154 `evolveTask`
- L5158 `putIntoBattle`
- L5180 `lookAtTop`
- L5326 `awakenLink`
- L5358 `unlink`
- L5380 `removeOwnSeals`
- L5415 `soulRaid`
- L5448 `withTargets`
- L5598 `abilityTasks`
- L5614 `fireElementEntered`
- L5624 `triggerFrom`
- L5679 `addSimultaneousSubject`
- L5691 `untapCreature`
- L5700 `triggerOthers`
- L5708 `whoMatches`
- L5713 `emit`
- L6031 `random`
- L6037 `shuffle`
- L6052 `topOfDeck`
- L6057 `draw`
- L6090 `deckToGrave`
- L6100 `moveCard`
- L6295 `deckLockedBy`
- L6300 `checkStateBased`
- L6345 `gameOver`
- L6365 `sendUnderToDeckBottom`
- L6380 `avertLossFromHand`
- L6397 `avertLossDestroySelf`
- L6434 `avertLossDestroyOwn`
- L6459 `avertLossUnder`
- L6475 `avertLoss`
- L6512 `name`
- L6520 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:576 · end:586

### exec
phase:1183 · turnSwitch:1187 · effect:1191 · denyTriggers:1210 · confirmOptional:1230 · castSpell:1247 · spellToGrave:1286 · enterBattle:1417 · leave:1733 · commandUnseal:1736 · attackSwap:1739 · attackSwapOrder:1742 · pickTrigger:1755 · stepTrigger:1758 · abilityEnd:1783 · kirifudash:1786 · attackEnd:1801 · linkRelease:1826 · hyperize:1844 · blockStep:1865 · attackResolve:1887 · battle:1912 · battleWon:1999 · beforeBreak:2003 · breakShields:2011 · shieldTrigger:2161 · orderShieldTriggers:2164

### execLeave
stay:2646 · millCheck:2648 · shedUnder:2660 · underToDeckBottom:2675 · unflip:2685 · shedTop:2694 · seal:2706 · escape:2715 · selfToMana:2725 · destroySelf:2728 · shieldToGrave:2731 · forbiddenCores:2746 · detachGear:2756 · faceUpShieldDown:2761 · faceUpShieldToGrave:2772 · avertCost:2790 · payCards:2823 · destroyOther:2859

### execEffect
draw:2965 · addManaFromDeck:2998 · addShieldFromDeck:3000 · choose:3008 · nextSummonDiscount:3013 · markUsed:3017 · deckTopTo:3022 · revealUntilSameCost:3078 · discardRandom:3099 · destroyDuplicates:3129 · seal:3147 · discardUnder:3151 · optional:3212 · opponentMay:3222 · sBack:3226 · ifChosen:3237 · repeat:3242 · chooseDest:3267 · revealTopAll:3286 · revealUntil:3313 · attachGear:3351 · buzzRenda:3381 · upToTimes:3410 · magibomber:3420 · crossToEvent:3450 · recross:3454 · yobinionFor:3469 · evolveOntoSelf:3480 · launcherE:3493 · lockAllBut:3518 · manual:3536 · extraTurn:3548 · skipRestOfTurn:3552 · ownerTopOrBottom:3561 · chooseName:3574 · useOnce:3594 · zoneGate:3599 · dSwitchFlip:3601 · winGame:3607 · breakShields:3611 · selfAction:3614 · turnStatic:3671 · playFree:3693 · cancelAttack:3710 · flipSelf:3717 · destroyTopCard:3738 · splitFate:3753 · castSelfTwin:3784 · castOwnTwin:3789 · atNextTurnStart:3808 · atTurnEnd:3809 · useAbilityOf:3822 · godLink:3860 · godUnlink:3875 · swapGraveMana:3893 · shieldForce:3902 · dynamo:3918 · shieldPlus:3928 · handPlay:3970 · revealTopUse:4006 · ninjaChange:4095 · payMana:4115 · grSummon:4125 · afterAttack:4136 · unlockHyper:4144 · drawWhenDestroyed:4149 · protectBelowChosen:4153 · ownerChoose:4160 · chooseNumber:4172 · lookAtHand:4182 · tapOrUntap:4187 · fight:4205 · fightPair:4213 · gachinko:4250 · flipShieldFace:4272 · forceBlock:4278 · conditional:4282 · chooseOne:4287 · lookAtTop:4310 · mekuraidDone:4312 · powerMod:4318 · grantKeyword:4338 · move:4358 · ownerSacrifice:4360 · bounce:4365 · toHand:4366 · shieldToHand:4367 · graveyardToHand:4368 · toMana:4369 · toGraveyard:4370 · toShield:4371 · toDeckBottom:4372 · toDeckTop:4373 · putIntoBattle:4374 · destroy:4376 · tap:4384 · untap:4386 · putSelfIntoBattle:4393 · warpSummon:4400 · shuffleDeck:4412 · graveToDeckBottom:4419 · keepOneEachToDeck:4442 · graveyardToDeck:4487 · refreshHandShields:4517 · selfUnder:4548 · underOrShieldPile:4561 · peekTopUse:4609 · revealTopCard:4644 · playRevealed:4689 · soulRaid:4712 · removeOwnSeals:4714 · awakenLink:4716 · shieldGamble:4719 · playFromHandFree:4739

### execMove
abyss:4886 · battle:4895 · under:4913 · deckTop:4916 · deckBottom:4928 · shieldTop:4930

### emit
CARD_DRAWN:5719 · CREATURE_SUMMONED:5724 · CREATURE_DESTROYED:5815 · CARD_MOVED:5849 · CREATURE_LEFT:5886 · ATTACK_DECLARED:5898 · CREATURE_TAPPED:5912 · SHIELD_LEFT:5919 · UNDER_LEFT:5934 · CARD_TARGETED:5941 · BLOCKED:5944 · BATTLE_WON:5955 · TURN_STARTED:5968 · TURN_ENDED:5971 · BROKE_SHIELDS:5974 · SHIELD_BROKEN:5979 · SHIELD_ADDED:5984 · CARD_DISCARDED:5989 · CARD_PLAYED:6008 · SPELL_CAST:6015

