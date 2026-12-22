---
tags: [codemap, generated]
generated: 2026-12-22
---
# src/core/engine/engine.ts（6688行）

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
- L6683 **export** fn `cancelableSource`

## メソッド

- L330 `handle`
- L445 `manualMoveByRule`
- L485 `manual`
- L493 `nextPhase`
- L500 `enterPhase`
- L506 `runPhase`
- L630 `turnSwitch`
- L674 `chargeMana`
- L687 `playCard`
- L785 `playAlt`
- L800 `payAlt`
- L867 `battleBonus`
- L881 `attack`
- L908 `respond`
- L931 `run`
- L967 `insertFront`
- L971 `flushTriggers`
- L992 `faceDownUntapped`
- L996 `offerHandTriggers`
- L1047 `pickManaToUntap`
- L1063 `gateCandidates`
- L1070 `gateReady`
- L1080 `fireZoneGates`
- L1096 `execZoneGate`
- L1139 `addTrigger`
- L1144 `execPickTrigger`
- L1170 `takeResponse`
- L1176 `effectTasks`
- L1181 `exec`
- L2206 `hasShieldTrigger`
- L2211 `execShieldTrigger`
- L2269 `spellTriggerGranted`
- L2276 `chosenCount`
- L2283 `conditionalTrigger`
- L2291 `execAttackSwap`
- L2372 `carryAttackCount`
- L2381 `stackFromBattle`
- L2412 `execCommandUnseal`
- L2469 `finalField`
- L2475 `sealsLocked`
- L2483 `sealCard`
- L2502 `afterSealRemoved`
- L2530 `crossGear`
- L2537 `godLinkHeads`
- L2553 `linkGod`
- L2563 `checkForcedAttack`
- L2568 `execLeave`
- L2939 `payCandidates`
- L2983 `execEffect`
- L4890 `useFree`
- L4937 `playFree`
- L4973 `execMove`
- L5109 `popTop`
- L5128 `faceUpShields`
- L5134 `removeFromShield`
- L5152 `placeOnShield`
- L5175 `putUnder`
- L5200 `underPlaced`
- L5206 `fireHyperspatialTriggers`
- L5221 `setTapped`
- L5229 `moveTo`
- L5239 `putEvolutionFree`
- L5286 `evolveTask`
- L5290 `putIntoBattle`
- L5312 `lookAtTop`
- L5461 `awakenLink`
- L5493 `unlink`
- L5515 `removeOwnSeals`
- L5550 `soulRaid`
- L5583 `withTargets`
- L5736 `abilityTasks`
- L5752 `fireElementEntered`
- L5762 `triggerFrom`
- L5817 `addSimultaneousSubject`
- L5829 `untapCreature`
- L5839 `graveWatchers`
- L5843 `awake`
- L5847 `triggerOthers`
- L5855 `whoMatches`
- L5860 `emit`
- L6183 `random`
- L6189 `shuffle`
- L6204 `topOfDeck`
- L6209 `draw`
- L6244 `deckToGrave`
- L6254 `moveCard`
- L6452 `deckLockedBy`
- L6457 `checkStateBased`
- L6502 `gameOver`
- L6522 `sendUnderToDeckBottom`
- L6537 `avertLossFromHand`
- L6554 `avertLossDestroySelf`
- L6591 `avertLossDestroyOwn`
- L6616 `avertLossUnder`
- L6632 `avertLoss`
- L6669 `name`
- L6677 `log`

## switch の case（`ラベル:行`）

### handle
RESPOND:334 · CROSS:336 · HYPERIZE:349 · CANCEL_EFFECT:358 · CONCEDE:368 · MANUAL_MOVE:371 · MANUAL_TAP:382 · MANUAL_DRAW:387 · MANUAL_SHUFFLE:392 · MANUAL_POWER:397 · MANUAL_LOG:402 · NEXT_PHASE:412 · END_TURN:415 · CHARGE_MANA:418 · PLAY_CARD:420 · ATTACK:423 · TAP_ABILITY:425

### runPhase
start:513 · draw:577 · end:587

### exec
phase:1184 · turnSwitch:1188 · effect:1192 · denyTriggers:1211 · confirmOptional:1231 · castSpell:1251 · spellToGrave:1292 · enterBattle:1423 · leave:1740 · commandUnseal:1743 · attackSwap:1746 · attackSwapOrder:1749 · pickTrigger:1762 · stepTrigger:1765 · abilityEnd:1790 · kirifudash:1793 · attackEnd:1808 · linkRelease:1833 · hyperize:1851 · blockStep:1872 · attackResolve:1900 · battle:1925 · battleWon:2021 · beforeBreak:2025 · breakShields:2033 · shieldTrigger:2183 · orderShieldTriggers:2186

### execLeave
stay:2671 · millCheck:2673 · shedUnder:2685 · underToDeckBottom:2700 · unflip:2710 · shedTop:2719 · seal:2731 · escape:2740 · selfToMana:2750 · destroySelf:2753 · shieldToGrave:2756 · forbiddenCores:2771 · detachGear:2781 · faceUpShieldDown:2786 · faceUpShieldToGrave:2797 · avertCost:2815 · payCards:2848 · destroyOther:2884

### execEffect
draw:2990 · addManaFromDeck:3023 · addShieldFromDeck:3025 · choose:3033 · nextSummonDiscount:3038 · markUsed:3042 · deckTopTo:3047 · revealUntilSameCost:3103 · discardRandom:3124 · destroyDuplicates:3159 · seal:3177 · discardUnder:3181 · optional:3242 · opponentMay:3252 · sBack:3256 · ifChosen:3267 · repeat:3272 · chooseDest:3297 · revealTopAll:3317 · revealUntil:3344 · attachGear:3382 · buzzRenda:3412 · upToTimes:3441 · magibomber:3451 · crossToEvent:3481 · recross:3485 · yobinionFor:3500 · evolveOntoSelf:3511 · launcherE:3524 · lockAllBut:3549 · manual:3567 · extraTurn:3579 · skipRestOfTurn:3583 · ownerTopOrBottom:3592 · chooseName:3605 · useOnce:3625 · zoneGate:3630 · dSwitchFlip:3632 · winGame:3638 · breakShields:3642 · selfAction:3645 · turnStatic:3702 · playFree:3724 · cancelAttack:3741 · flipSelf:3748 · destroyTopCard:3769 · splitFate:3784 · castSelfTwin:3815 · castOwnTwin:3820 · atNextTurnStart:3839 · atTurnEnd:3840 · useAbilityOf:3853 · godLink:3891 · godUnlink:3906 · swapGraveMana:3924 · shieldForce:3933 · dynamo:3949 · shieldPlus:3959 · handPlay:4001 · revealTopUse:4037 · ninjaChange:4126 · payMana:4146 · grSummon:4157 · afterAttack:4168 · unlockHyper:4176 · drawWhenDestroyed:4181 · protectBelowChosen:4185 · ownerChoose:4192 · chooseNumber:4204 · lookAtHand:4214 · tapOrUntap:4219 · fight:4237 · fightPair:4245 · gachinko:4282 · flipShieldFace:4304 · forceBlock:4310 · conditional:4314 · chooseOne:4319 · lookAtTop:4350 · redirectAttack:4352 · putSelfOnto:4367 · becomeChosen:4380 · lockAttackUpToChosenCost:4389 · enterFromGrave:4396 · castManaTwins:4399 · mekuraidDone:4435 · powerMod:4441 · grantKeyword:4461 · move:4481 · ownerSacrifice:4483 · bounce:4488 · toHand:4489 · shieldToHand:4490 · graveyardToHand:4491 · toMana:4492 · toGraveyard:4493 · toShield:4494 · toDeckBottom:4495 · toDeckTop:4496 · putIntoBattle:4497 · destroy:4499 · tap:4507 · untap:4509 · turnFaceDown:4516 · putSelfIntoBattle:4521 · warpSummon:4528 · shuffleDeck:4540 · graveToDeckBottom:4547 · keepOneEachToDeck:4570 · graveyardToDeck:4615 · refreshHandShields:4645 · selfUnder:4676 · underOrShieldPile:4689 · peekTopUse:4737 · revealTopCard:4772 · playRevealed:4817 · soulRaid:4840 · removeOwnSeals:4842 · awakenLink:4844 · shieldGamble:4847 · playFromHandFree:4867

### execMove
abyss:5018 · battle:5027 · under:5045 · deckTop:5048 · deckBottom:5060 · shieldTop:5062

### emit
CARD_DRAWN:5866 · CREATURE_SUMMONED:5871 · CREATURE_DESTROYED:5962 · CARD_MOVED:6001 · CREATURE_LEFT:6038 · ATTACK_DECLARED:6050 · CREATURE_TAPPED:6064 · SHIELD_LEFT:6071 · UNDER_LEFT:6086 · CARD_TARGETED:6093 · BLOCKED:6096 · BATTLE_WON:6107 · TURN_STARTED:6120 · TURN_ENDED:6123 · BROKE_SHIELDS:6126 · SHIELD_BROKEN:6131 · SHIELD_ADDED:6136 · CARD_DISCARDED:6141 · CARD_PLAYED:6160 · SPELL_CAST:6167

